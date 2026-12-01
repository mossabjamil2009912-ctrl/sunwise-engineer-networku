import { describe, expect, it } from "vitest";
import catalog from "./fixtures/customer-catalog.json";
import { afterEquipment, availableInverters, buildQuote, dailyFor, flowReducer, hourlyLoads, hoursInput, initialFlow, nightFor, nightOptions, replaceBattery, replaceStorage, stageAfterValue, storageOptions, type FlowHistory, type FlowState } from "@/lib/customer-flow/flow";
import { operatingHoursCount, nightPctFromHours } from "@/lib/customer-flow/load-hours";
import { F } from "@/lib/customer-flow/formulas";

const items = catalog.items, price = catalog.kwh_price;
function configured(path: "res" | "com", daily: number, voltage: "lv" | "hv" | null = null): FlowState {
  return { ...initialFlow(path), amount: String(daily * price * 26), voltage, invMode: "pick" };
}
function sized(state: FlowState) {
  const inverter = availableInverters(state, items, price)[0];
  if (!inverter) throw new Error("Expected a catalog inverter");
  const next = { ...state, inverter };
  return { ...next, ...buildQuote(next, items, price) };
}
describe("reference customer residential/commercial paths", () => {
  it("residential starts at monthly bill, commercial at estimation method", () => {
    expect(initialFlow("res").stage).toBe("value");
    expect(initialFlow("com").stage).toBe("method");
  });
  it("residential shows balanced and night-heavy choices; commercial includes day-heavy", () => {
    expect(nightOptions("res")).toEqual([50, 70]);
    expect(nightOptions("com")).toEqual([30, 50, 70]);
  });
  it("residential monthly bills use reference 26-day conversion", () => {
    expect(dailyFor({ ...initialFlow("res"), amount: "7540" }, 290)).toBe(1);
    expect(F.days).toBe(26);
  });
  it("commercial monthly/day/hour kWh conversions match the reference", () => {
    const state = { ...initialFlow("com"), method: "kwh" as const };
    expect(dailyFor({ ...state, amount: "260", unit: "month" }, price)).toBe(10);
    expect(dailyFor({ ...state, amount: "10", unit: "day" }, price)).toBe(10);
    expect(dailyFor({ ...state, amount: "2", unit: "hour", periods: [{ from: 8, to: 18 }] }, price)).toBe(20);
  });
  it("commercial diesel litres convert by 0.27 and 26 operating days", () => {
    expect(dailyFor({ ...initialFlow("com"), method: "diesel", amount: "70.2" }, price)).toBeCloseTo(10);
  });
  it("hourly intervals support overnight and overlapping hours count once", () => {
    const periods = [{ from: 20, to: 4 }, { from: 22, to: 2 }];
    expect(operatingHoursCount(periods)).toBe(8);
    expect(nightPctFromHours(periods)).toBe(100);
    const state = { ...initialFlow("com"), method: "kwh" as const, unit: "hour" as const, amount: "2", periods };
    expect(hoursInput(state)).toBe(true);
    expect(nightFor(state)).toBe(100);
    expect(dailyFor(state, price)).toBe(16);
  });
  it("study loads preserve hourly energy and ignore zero-length intervals", () => {
    const state = { ...initialFlow("com"), method: "kwh" as const, unit: "hour" as const, amount: "2", periods: [{ from: 20, to: 4 }, { from: 22, to: 2 }, { from: 9, to: 9 }] };
    const loads = hourlyLoads(state, price);
    if (!loads) throw new Error("Expected hourly loads");
    expect(loads.reduce((sum, load) => sum + load, 0)).toBe(16);
    expect(loads[9]).toBe(0); expect(loads[23]).toBe(2);
  });
  it("small homes go to day/night; equation homes go to inverter; business to voltage", () => {
    expect(stageAfterValue(configured("res", 2.5), price)).toBe("night");
    expect(stageAfterValue(configured("res", 40), price)).toBe("inv-mode");
    expect(stageAfterValue(configured("com", 40), price)).toBe("voltage");
  });
  it("residential equation choices only have 8/12 kW single-phase inverters", () => {
    const options = availableInverters(configured("res", 40), items, price);
    expect(options.length).toBeGreaterThan(0);
    expect(options.every((p) => [8, 12].includes(p.kw) && !p.three && !p.hv)).toBe(true);
  });
  it("commercial HV and LV choices are separated", () => {
    const hv = availableInverters(configured("com", 160, "hv"), items, price);
    const lv = availableInverters(configured("com", 40, "lv"), items, price);
    expect(hv.length).toBeGreaterThan(0); expect(lv.length).toBeGreaterThan(0);
    expect(hv.every((p) => p.hv)).toBe(true); expect(lv.every((p) => !p.hv)).toBe(true);
  });
  it("load-based choices cover the entered peak load", () => {
    const options = availableInverters({ ...configured("com", 160, "hv"), invMode: "load", load: "65" }, items, price);
    expect(options.length).toBeGreaterThan(0);
    expect(options.every((p) => p.units * p.kw >= 65)).toBe(true);
  });
  it("quote generation takes live catalog prices rather than preset prices", () => {
    const state = configured("res", 2.5), live = items.map((i) => i.key === "PV_SUNTECH_595" ? { ...i, price: 123.45 } : i);
    const quote = buildQuote(state, live, price);
    expect(quote.lines.find((l) => l.key === "PV_SUNTECH_595")?.price).toBe(123.45);
  });
  it("LV battery selection keeps inverter/panels and changes requested battery", () => {
    const state = sized(configured("res", 40));
    expect(afterEquipment(state, items, price)).toBe("storage");
    const lines = replaceBattery(state, "f16", items, price);
    expect(lines.some((l) => l.key === "BAT_FIDUS_16K")).toBe(true);
    expect(lines.filter((l) => l.key.startsWith("INV_") || l.key.startsWith("PV_"))).toEqual(state.lines.filter((l) => l.key.startsWith("INV_") || l.key.startsWith("PV_")));
  });
  it("HV storage choices come from supported live catalog equipment", () => {
    const state = sized(configured("com", 160, "hv")), groups = storageOptions(state, items, price);
    expect(groups.length).toBeGreaterThan(0);
    const choice = groups.flatMap((g) => g.opts).find((o) => o === "m1");
    if (!choice) throw new Error("Expected M1 catalog storage option");
    expect(replaceStorage(state, choice, items, price).some((l) => l.key === "BAT_PYLON_M1_4_74K")).toBe(true);
  });
  it("backtracking restores prior answers and invalidates later equipment", () => {
    const original = configured("res", 40);
    let flow: FlowHistory = { current: original, past: [] };
    flow = flowReducer(flow, { type: "next", stage: "inv-mode" });
    flow = flowReducer(flow, { type: "next", stage: "night", patch: { inverter: sized(original).inverter } });
    flow = flowReducer(flow, { type: "back" });
    expect(flow.current.inverter).toBeNull();
    flow = flowReducer(flow, { type: "back" });
    flow = flowReducer(flow, { type: "edit", patch: { amount: "7540" } });
    expect(stageAfterValue(flow.current, price)).toBe("night");
    expect(flow.current.lines).toEqual([]);
  });
});
import { F, applyEquations, type EqItem, type EqLine } from "./formulas";
import { applyAutoRules, type CatItem } from "./auto-rules";
import { catalogKeyFor, dailyNeed, eqEligible, optionsForCom, optionsForResBill, orderLines, RES_INV_KEY, shiftDayNight, templateOf, type ComMethod, type DayNight, type Preset } from "./preset-selection";
import { buildSystem, inverterOptions, inverterOptionsForLoad, type InvPick } from "./sizing";
import { operatingHoursCount, nightPctFromHours, type HourPeriod, type KwhUnit } from "./load-hours";
import { lvBatSizes, lvCatalogItem, lvChoices, lvProtectionSwap, LV_SIZE_OF, type LvBatOpt } from "./lv-battery";
import { applyStorage, hvCapacity, storageAvailable, storageParts, STORAGE_GROUPS, type StorageChoice } from "./storage";
import { extraBundles, offersExtras, MOUNT_PREFIX, type ExtraSel } from "./extra-bundles";

export type Stage = "method" | "value" | "voltage" | "inv-mode" | "load" | "brand" | "inverter" | "night" | "storage" | "extras" | "result" | "purchase";
export type FlowState = {
  path: "res" | "com"; stage: Stage; method: ComMethod; unit: KwhUnit; amount: string;
  periods: HourPeriod[]; useHours: boolean; night: DayNight; voltage: "lv" | "hv" | null;
  invMode: "load" | "pick" | null; load: string; brand: string; inverter: InvPick | null;
  lines: EqLine[]; title: string; extras: ExtraSel;
};
export const initialFlow = (path: "res" | "com"): FlowState => ({ path, stage: path === "res" ? "value" : "method", method: "bill", unit: "month", amount: "", periods: [{ from: 8, to: 22 }], useHours: false, night: 50, voltage: null, invMode: null, load: "", brand: "", inverter: null, lines: [], title: "", extras: { gnd: false, lp: false, mount: null } });
export type FlowHistory = { current: FlowState; past: FlowState[] };
export type FlowAction = { type: "edit"; patch: Partial<FlowState> } | { type: "next"; stage: Stage; patch?: Partial<FlowState> } | { type: "back" };
export function flowReducer(flow: FlowHistory, action: FlowAction): FlowHistory {
  if (action.type === "edit") return { ...flow, current: { ...flow.current, ...action.patch } };
  if (action.type === "back") {
    const previous = flow.past.at(-1);
    return previous ? { current: previous, past: flow.past.slice(0, -1) } : flow;
  }
  return { past: [...flow.past, flow.current], current: { ...flow.current, ...action.patch, stage: action.stage } };
}
export const hoursInput = (s: FlowState) => s.path === "com" && s.method === "kwh" && s.unit === "hour";
export const dailyFor = (s: FlowState, price: number) => dailyNeed(s.path, s.method, Number(s.amount), price, s.unit, operatingHoursCount(s.periods));
export const nightFor = (s: FlowState) => s.useHours || hoursInput(s) ? nightPctFromHours(s.periods) : F.night[s.night];
export function hourlyLoads(s: FlowState, price: number): number[] | null {
  if (!s.useHours && !hoursInput(s)) return null;
  const hours = operatingHoursCount(s.periods);
  if (hours === 0) return null;
  const perHour = dailyFor(s, price) / hours;
  return Array.from({ length: 24 }, (_, hour) => s.periods.some((p) => p.from < p.to ? hour >= p.from && hour < p.to : p.from > p.to && (hour >= p.from || hour < p.to)) ? perHour : 0);
}
export function presetFor(s: FlowState, price: number): Preset | null {
  return (s.path === "res" ? optionsForResBill(Number(s.amount), price) : optionsForCom(s.method, Number(s.amount), price, s.unit, operatingHoursCount(s.periods)))[0] ?? null;
}
export function equationType(s: FlowState, price: number): "res" | "com" { return s.path === "com" ? "com" : presetFor(s, price)?.type ?? "res"; }
export function stageAfterValue(s: FlowState, price: number): Stage {
  const preset = presetFor(s, price);
  if (!preset) throw new Error("لا توجد منظومة مناسبة لهذا الاستهلاك؛ تواصل مع فريق أكتس");
  if (F.mode === "eq" && eqEligible(preset)) return equationType(s, price) === "com" ? "voltage" : "inv-mode";
  return "night";
}
export const nightOptions = (path: "res" | "com") => path === "res" ? [50, 70] as const : [30, 50, 70] as const;
export function availableInverters(s: FlowState, items: EqItem[], price: number): InvPick[] {
  const type = equationType(s, price), need = dailyFor(s, price), hv = s.voltage === null ? undefined : s.voltage === "hv";
  const all = s.invMode === "load" ? inverterOptionsForLoad(items, need, Number(s.load), type === "com", F, hv) : inverterOptions(items, need, type === "com", F, hv);
  return all.filter((p) => type === "com" || RES_INV_KEY.test(p.key));
}
const specs = (item: EqItem) => Array.isArray(item.specs) ? item.specs.map(String) : [];
export const itemLine = (item: EqItem, qty: number): EqLine => ({ key: item.key, name: item.name, unit: item.unit, price: Number(item.price ?? 0), qty, specs: specs(item) });
/** Old templates may select quantities, but cannot supply equipment or prices. */
const liveLines = (lines: EqLine[], items: EqItem[]): EqLine[] => lines.flatMap((line) => {
  const item = items.find((i) => i.key === line.key);
  return item ? [{ ...line, ...itemLine(item, line.qty) }] : [];
});
export function finalizeLines(lines: EqLine[], items: EqItem[], type: "res" | "com"): EqLine[] {
  const equations = applyEquations(liveLines(lines, items), items, (line) => line.key, F, type);
  const catalog: CatItem[] = items.map((i) => ({ ...i, specs: i.specs ?? [], active: i.active !== false, kind: i.kind ?? "item" }));
  return orderLines(liveLines(applyAutoRules(equations, catalog, (l) => l.key, type), items), (l) => items.find((i) => i.key === l.key)?.category);
}
export function buildQuote(s: FlowState, items: EqItem[], price: number): { lines: EqLine[]; title: string } {
  const initial = presetFor(s, price);
  if (!initial) throw new Error("لا توجد منظومة مناسبة");
  const need = dailyFor(s, price), pct = nightFor(s), type = equationType(s, price);
  const equation = F.mode === "eq" && eqEligible(initial);
  if (equation && !s.inverter) throw new Error("اختر الإنفرتر أولاً");
  const preset = equation ? initial : shiftDayNight(initial, s.night, need, s.useHours || hoursInput(s) ? pct : undefined);
  const template = equation && s.inverter ? buildSystem(templateOf(preset), items, need, pct, s.inverter) : templateOf(preset);
  const lines: EqLine[] = [];
  for (const [key, qty] of template) {
    const item = items.find((i) => i.key === key);
    if (item) lines.push(itemLine(item, qty));
    // Missing legacy accessories are not requirements or fallback quote items.
    // Essential equipment must still exist; never produce an incomplete sized system.
    else if (/^(INV_|PV_|BAT_)/.test(key)) throw new Error("صنف المنظومة غير متوفر: " + key);
  }
  return { lines: finalizeLines(lines, items, type), title: equation && s.inverter ? `${s.inverter.units > 1 ? `${s.inverter.units} × ` : ""}${s.inverter.kw} كيلو — ${s.inverter.hv ? "HV" : "LV"}` : preset.title };
}
export function batteryOptions(s: FlowState, items: EqItem[], price: number) {
  const need = dailyFor(s, price) * nightFor(s) / 100;
  const sized = s.lines.some((l) => /^INV_[A-Z]+_(8|12|16|20)K_(1P|3P)$/.test(l.key));
  return lvChoices(s.lines, items, sized && need > 0 ? lvBatSizes(need, F.dod).sizes : undefined);
}
export function storageOptions(s: FlowState, items: EqItem[], price: number) {
  if (!(hvCapacity(s.lines, items) > 0)) return [];
  const need = dailyFor(s, price) * nightFor(s) / 100;
  return STORAGE_GROUPS.map((group) => ({ ...group, opts: group.opts.filter((choice) => storageAvailable(choice, need) && (choice === "h112s" || storageParts(choice, need)?.every(([key]) => items.some((i) => i.key === key)))) })).filter((group) => group.opts.length > 0);
}
export function replaceBattery(s: FlowState, option: LvBatOpt, items: EqItem[], price: number): EqLine[] {
  const item = lvCatalogItem(option, items);
  if (!item) throw new Error("البطارية غير متوفرة");
  const need = dailyFor(s, price) * nightFor(s) / 100;
  const sized = s.lines.some((l) => /^INV_[A-Z]+_(8|12|16|20)K_(1P|3P)$/.test(l.key));
  const count = lvBatSizes(need, F.dod).count[LV_SIZE_OF[option]];
  const swap = lvProtectionSwap(s.lines, option);
  return s.lines.map((line) => {
    if (items.find((i) => i.key === line.key)?.category === "batteries") return itemLine(item, sized ? count : line.qty);
    if (swap && line.key === swap.from) { const protection = items.find((i) => i.key === swap.to); if (protection) return itemLine(protection, 1); }
    return line;
  });
}
export const replaceStorage = (s: FlowState, choice: StorageChoice, items: EqItem[], price: number) => applyStorage(s.lines, choice, items, F, dailyFor(s, price) * nightFor(s) / 100);
export const hasExtras = (s: FlowState, items: EqItem[]) => offersExtras(s.lines) && items.some((i) => i.category === "grounding" || i.category === "lightning" || i.key.startsWith(MOUNT_PREFIX));
export function afterEquipment(s: FlowState, items: EqItem[], price: number): Stage {
  if (batteryOptions(s, items, price) || storageOptions(s, items, price).length > 0) return "storage";
  return hasExtras(s, items) ? "extras" : "result";
}
export function withExtras(s: FlowState, items: EqItem[]): EqLine[] {
  const inverters = s.lines.filter((l) => items.find((i) => i.key === l.key)?.category === "inverters").reduce((n, l) => n + l.qty, 0);
  const panels = s.lines.filter((l) => items.find((i) => i.key === l.key)?.category === "panels").reduce((n, l) => n + l.qty, 0);
  return liveLines([...s.lines, ...extraBundles(s.extras, inverters, panels, items.map((i) => ({ ...i, specs: i.specs ?? [] })))], items);
}
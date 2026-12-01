import { afterEach, describe, expect, it, vi } from "vitest";
import { callMainBridge, getMainBridge, MAIN_BRIDGE_DEFAULT } from "@/lib/main-bridge.server";

const fetchMock = vi.fn();

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  delete process.env["ACTES_MAIN_BRIDGE"];
});

describe("main project bridge", () => {
  it("reads the live catalog without server caching", async () => {
    vi.stubGlobal("fetch", fetchMock.mockResolvedValue(Response.json({ kwh_price: 310, items: [], presets: [] })));

    await expect(getMainBridge<{ kwh_price: number }>()).resolves.toMatchObject({ kwh_price: 310 });

    expect(fetchMock).toHaveBeenCalledWith(MAIN_BRIDGE_DEFAULT, {
      headers: { accept: "application/json" },
      cache: "no-store",
    });
  });

  it("posts the requested action and data as JSON to the fixed public API", async () => {
    vi.stubGlobal("fetch", fetchMock.mockResolvedValue(Response.json({ ok: true, result: [] })));

    await expect(callMainBridge<unknown[]>("listEngineers")).resolves.toEqual([]);

    expect(fetchMock).toHaveBeenCalledWith(MAIN_BRIDGE_DEFAULT, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ action: "listEngineers", data: {} }),
      cache: "no-store",
    });
  });

  it("returns the main project's service error instead of reporting success", async () => {
    vi.stubGlobal("fetch", fetchMock.mockResolvedValue(Response.json({ ok: false, error: "المهندس غير متاح" }, { status: 400 })));

    await expect(callMainBridge("serviceRequest", {})).rejects.toThrow("المهندس غير متاح");
  });
});

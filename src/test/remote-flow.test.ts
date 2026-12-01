import { afterEach, describe, expect, it } from "vitest";
import { configureRemoteOptions, orderedFlowStages, parseRemoteFlow, remoteTitle, resolveRemoteStage } from "@/lib/customer-flow/remote-flow";
import { applyFormulas, DEFAULT_FORMULAS, F, mergeFormulas } from "@/lib/customer-flow/formulas";
import { serviceRequestPayload } from "@/lib/engineer-requests";
import { catalogQuery, engineerQuery, engineersQuery } from "@/lib/queries";

afterEach(() => applyFormulas(DEFAULT_FORMULAS));

describe("remote customer flow", () => {
  it("applies a published step title and ordered, renamed, and hidden options", () => {
    const config = parseRemoteFlow({
      version: 3,
      steps: [{ id: "method", title: "كيف تريد الحساب؟", options: [
        { id: "bill", title: "من الفاتورة", order: 2 },
        { id: "kwh", title: "من الاستهلاك", order: 1 },
        { id: "diesel", hidden: true },
      ] }],
    });

    expect(remoteTitle(config, "method", "العنوان القديم")).toBe("كيف تريد الحساب؟");
    expect(configureRemoteOptions(config, "method", [
      { id: "bill", title: "فاتورة" },
      { id: "kwh", title: "كيلووات" },
      { id: "diesel", title: "ديزل" },
    ])).toEqual([{ id: "kwh", title: "من الاستهلاك" }, { id: "bill", title: "من الفاتورة" }]);
  });

  it("honours a published transition and skips a hidden destination safely", () => {
    const config = parseRemoteFlow({ version: 1, steps: [
      { id: "value", next: "voltage" },
      { id: "voltage", hidden: true, order: 1 },
      { id: "inv-mode", order: 2 },
      { id: "night", order: 3 },
    ] });

    expect(resolveRemoteStage(config, "value", "night")).toBe("inv-mode");
    expect(orderedFlowStages(config)?.slice(0, 3)).toEqual(["voltage", "inv-mode", "night"]);
  });

  it("rejects duplicate steps and a result step hidden by remote configuration", () => {
    expect(parseRemoteFlow({ version: 1, steps: [{ id: "value" }, { id: "value" }] })).toBeNull();
    expect(parseRemoteFlow({ version: 1, steps: [{ id: "result", hidden: true }] })).toBeNull();
    expect(parseRemoteFlow({ version: 1, steps: [{ id: "value", next: "value" }] })).toBeNull();
  });

  it("validates and applies a remotely published formula value", () => {
    expect(mergeFormulas({ sun: 6.25 }).sun).toBe(6.25);
    applyFormulas({ sun: 6.25 });
    expect(F.sun).toBe(6.25);
    expect(F.days).toBe(DEFAULT_FORMULAS.days);
  });
});

describe("service request contract", () => {
  it("sends the requested notes and city together with fields required by the live API", () => {
    expect(serviceRequestPayload({
      engineer_id: "3f77321e-dc5d-4ca4-8511-fa47ef21c36d",
      name: "عميل",
      phone: "777123456",
      service: "فحص منظومة",
      governorate: "أمانة العاصمة",
      city: "صنعاء",
      location: "حي حدة",
      description: "فحص منظومة المنزل",
      attachments: [],
    })).toEqual({
      engineer_id: "3f77321e-dc5d-4ca4-8511-fa47ef21c36d",
      name: "عميل",
      phone: "777123456",
      service: "فحص منظومة",
      city: "صنعاء",
      notes: "فحص منظومة المنزل",
      governorate: "أمانة العاصمة",
      location: "حي حدة",
      description: "فحص منظومة المنزل",
      attachments: [],
    });
  });
});

describe("live page refresh", () => {
  it("refetches engineers, profiles, and catalog whenever their pages mount", () => {
    for (const options of [engineersQuery(), engineerQuery("3f77321e-dc5d-4ca4-8511-fa47ef21c36d"), catalogQuery()]) {
      expect(options.staleTime).toBe(0);
      expect(options.refetchOnMount).toBe("always");
      expect(options.refetchOnWindowFocus).toBe(true);
    }
  });
});

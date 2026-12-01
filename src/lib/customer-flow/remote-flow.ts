import { z } from "zod";

/** Public, versioned configuration contract shared with the main project. */
export const FLOW_STAGES = ["method", "value", "voltage", "inv-mode", "load", "brand", "inverter", "night", "storage", "extras", "result", "purchase"] as const;
export type RemoteStage = (typeof FLOW_STAGES)[number];

const StageId = z.enum(FLOW_STAGES);
const Option = z.object({
  id: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(300).optional(),
  desc: z.string().trim().max(1000).optional(),
  hidden: z.boolean().optional(),
  order: z.number().int().min(0).max(1000).optional(),
});
const Step = z.object({
  id: StageId,
  title: z.string().trim().min(1).max(300).optional(),
  description: z.string().trim().max(1000).optional(),
  hidden: z.boolean().optional(),
  order: z.number().int().min(0).max(1000).optional(),
  next: StageId.optional(),
  options: z.array(Option).max(100).optional(),
});
const RemoteFlow = z.object({
  version: z.number().int().positive(),
  steps: z.array(Step).max(FLOW_STAGES.length),
});

export type RemoteFlowConfig = z.infer<typeof RemoteFlow>;
export type RemoteFlowStep = z.infer<typeof Step>;
export type RemoteOption = { id: string; title: string; desc?: string };

/** Invalid or ambiguous remote configuration is ignored instead of breaking a customer journey. */
export function parseRemoteFlow(value: unknown): RemoteFlowConfig | null {
  if (value == null) return null;
  const parsed = RemoteFlow.safeParse(value);
  if (!parsed.success) return null;
  const ids = parsed.data.steps.map((step) => step.id);
  if (new Set(ids).size !== ids.length) return null;
  if (parsed.data.steps.some((step) => step.next === step.id || (step.id === "result" && step.hidden))) return null;
  if (parsed.data.steps.some((step) => step.options && new Set(step.options.map((option) => option.id)).size !== step.options.length)) return null;
  return parsed.data;
}

export const remoteStep = (config: RemoteFlowConfig | null, stage: RemoteStage) =>
  config?.steps.find((step) => step.id === stage);

export const remoteTitle = (config: RemoteFlowConfig | null, stage: RemoteStage, fallback: string) =>
  remoteStep(config, stage)?.title || fallback;

export function orderedFlowStages(config: RemoteFlowConfig | null): RemoteStage[] {
  if (!config) return [...FLOW_STAGES];
  return [...FLOW_STAGES].sort((a, b) => {
    const sa = remoteStep(config, a), sb = remoteStep(config, b);
    if (sa?.order == null && sb?.order == null) return FLOW_STAGES.indexOf(a) - FLOW_STAGES.indexOf(b);
    if (sa?.order == null) return 1;
    if (sb?.order == null) return -1;
    return sa.order - sb.order || FLOW_STAGES.indexOf(a) - FLOW_STAGES.indexOf(b);
  });
}

/** A step can override its normal destination; hidden destinations skip to the next visible configured step. */
export function resolveRemoteStage(config: RemoteFlowConfig | null, current: RemoteStage, intended: RemoteStage): RemoteStage | null {
  if (!config) return intended;
  const ordered = orderedFlowStages(config);
  let target = remoteStep(config, current)?.next ?? intended;
  for (let count = 0; count < ordered.length && remoteStep(config, target)?.hidden; count += 1) {
    const index = ordered.indexOf(target);
    const next = ordered.slice(Math.max(0, index + 1)).find((id) => !remoteStep(config, id)?.hidden);
    if (!next) return null;
    target = next;
  }
  return remoteStep(config, target)?.hidden ? null : target;
}

/** Applies remote labels/descriptions, then hides and orders options without changing their business ids. */
export function configureRemoteOptions<T extends RemoteOption>(config: RemoteFlowConfig | null, stage: RemoteStage, options: readonly T[]): T[] {
  const overrides = remoteStep(config, stage)?.options ?? [];
  return options
    .map((option) => {
      const override = overrides.find((item) => item.id === option.id);
      return {
        option: {
          ...option,
          title: override?.title || option.title,
          ...(override?.desc !== undefined ? { desc: override.desc } : {}),
        },
        hidden: override?.hidden ?? false,
        order: override?.order,
      };
    })
    .filter((item) => !item.hidden)
    .sort((a, b) => {
      if (a.order == null && b.order == null) return 0;
      if (a.order == null) return 1;
      if (b.order == null) return -1;
      return a.order - b.order;
    })
    .map((item) => item.option);
}

import { queryOptions } from "@tanstack/react-query";
import { getEngineer, getCatalog, getReviewInfo, listEngineers } from "@/lib/acts.functions";

const live = {
  staleTime: 0,
  gcTime: 5 * 60_000,
  refetchOnMount: "always" as const,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
};

export const catalogQuery = () =>
  queryOptions({ queryKey: ["main-catalog"], queryFn: () => getCatalog(), ...live });
export const engineersQuery = () =>
  queryOptions({ queryKey: ["main-engineers"], queryFn: () => listEngineers(), ...live });
export const engineerQuery = (id: string) =>
  queryOptions({ queryKey: ["main-engineer", id], queryFn: () => getEngineer({ data: { id } }), ...live });
export const reviewInfoQuery = (token: string) =>
  queryOptions({ queryKey: ["review-info", token], queryFn: () => getReviewInfo({ data: { token } }) });

import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiClient } from "../api-client";

export const ACTIVE_EDITION_QUERY_KEY = ["motivingo", "active-edition"];

export const activeEditionQueryOptions = queryOptions({
  queryKey: ACTIVE_EDITION_QUERY_KEY,
  queryFn: async () => {
    const response = await ApiClient.instance.get("/api/motivingo/active-edition");
    return response.data;
  },
  staleTime: 1000 * 30,
});

export function useActiveEdition() {
  return useQuery({
    ...activeEditionQueryOptions,
    select: (data: any) => data?.data ?? null,
  });
}

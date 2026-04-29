import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiClient } from "../../api-client";

export const MOTIVINGO_EDITIONS_QUERY_KEY = ["admin", "motivingo", "editions"];

export const motivingoEditionsQueryOptions = queryOptions({
  queryKey: MOTIVINGO_EDITIONS_QUERY_KEY,
  queryFn: async () => {
    const response = await ApiClient.instance.get("/api/motivingo/editions");
    return response.data;
  },
});

export function useMotivingoEditions() {
  return useQuery({
    ...motivingoEditionsQueryOptions,
    select: (data: any) => data?.data ?? [],
  });
}

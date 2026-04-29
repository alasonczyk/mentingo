import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiClient } from "../../api-client";

export const MOTIVINGO_SETTINGS_QUERY_KEY = ["admin", "motivingo", "settings"];

export const motivingoSettingsQueryOptions = queryOptions({
  queryKey: MOTIVINGO_SETTINGS_QUERY_KEY,
  queryFn: async () => {
    const response = await ApiClient.instance.get("/api/motivingo/settings");
    return response.data;
  },
});

export function useMotivingoSettings() {
  return useQuery({
    ...motivingoSettingsQueryOptions,
    select: (data: any) => data?.data ?? { motivingoEnabled: false },
  });
}

import { queryOptions, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { ApiClient } from "../api-client";

export const motivingoStatusQueryOptions = queryOptions({
  queryKey: ["motivingoStatus"],
  queryFn: async () => {
    try {
      const response = await ApiClient.instance.get("/api/motivingo/status");
      return response.data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 401) {
        return null;
      }
      throw error;
    }
  },
  staleTime: 1000 * 60 * 2,
});

export function useMotivingoStatus() {
  return useQuery({
    ...motivingoStatusQueryOptions,
    select: (data) => data?.data ?? { motivingoEnabled: false, hasActiveEdition: false },
  });
}

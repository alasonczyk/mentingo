import { useInfiniteQuery } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";

export const motivingoPointsHistoryQueryKey = (editionId: string) => [
  "admin",
  "motivingo",
  "editions",
  editionId,
  "points-history",
];

export function useMotivingoPointsHistory(editionId: string) {
  return useInfiniteQuery({
    queryKey: motivingoPointsHistoryQueryKey(editionId),
    queryFn: async ({ pageParam }) => {
      const params = pageParam ? { cursor: pageParam } : {};
      const response = await ApiClient.instance.get(
        `/api/motivingo/editions/${editionId}/points-history`,
        { params },
      );
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: any) => lastPage?.data?.nextCursor ?? undefined,
    staleTime: 1000 * 30,
  });
}

import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiClient } from "../../api-client";

export const motivingoRewardsQueryKey = (editionId: string) => [
  "admin",
  "motivingo",
  "editions",
  editionId,
  "rewards",
];

export const motivingoRewardsQueryOptions = (editionId: string) =>
  queryOptions({
    queryKey: motivingoRewardsQueryKey(editionId),
    queryFn: async () => {
      const response = await ApiClient.instance.get(
        `/api/motivingo/editions/${editionId}/rewards`,
      );
      return response.data;
    },
  });

export function useMotivingoRewards(editionId: string) {
  return useQuery({
    ...motivingoRewardsQueryOptions(editionId),
    select: (data: any) => data?.data ?? [],
  });
}

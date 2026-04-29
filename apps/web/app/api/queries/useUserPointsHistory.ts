import { useQuery } from "@tanstack/react-query";

import { ApiClient } from "../api-client";

export function useUserPointsHistory(editionId: string | undefined) {
  return useQuery({
    queryKey: ["motivingo", "points-history", editionId],
    queryFn: async () => {
      const response = await ApiClient.instance.get("/api/motivingo/me/points");
      return response.data;
    },
    select: (data: any) => data?.data?.history ?? [],
    enabled: !!editionId,
    staleTime: 1000 * 30,
  });
}

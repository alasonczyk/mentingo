import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { motivingoRewardsQueryKey } from "~/api/queries/admin/useMotivingoRewards";

type CreateRewardInput = {
  editionId: string;
  name: string;
  pointsThreshold: number;
  displayOrder?: number;
  imageUrl?: string | null;
};

export function useCreateReward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ editionId, ...data }: CreateRewardInput) => {
      const response = await ApiClient.instance.post(
        `/api/motivingo/editions/${editionId}/rewards`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, { editionId }) => {
      queryClient.invalidateQueries({ queryKey: motivingoRewardsQueryKey(editionId) });
    },
  });
}

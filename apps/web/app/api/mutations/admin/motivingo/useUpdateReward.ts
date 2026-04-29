import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { motivingoRewardsQueryKey } from "~/api/queries/admin/useMotivingoRewards";

type UpdateRewardInput = {
  editionId: string;
  rewardId: string;
  name?: string;
  pointsThreshold?: number;
  displayOrder?: number;
  imageUrl?: string | null;
};

export function useUpdateReward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ editionId, rewardId, ...data }: UpdateRewardInput) => {
      const response = await ApiClient.instance.patch(
        `/api/motivingo/editions/${editionId}/rewards/${rewardId}`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, { editionId }) => {
      queryClient.invalidateQueries({ queryKey: motivingoRewardsQueryKey(editionId) });
    },
  });
}

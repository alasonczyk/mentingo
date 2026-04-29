import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { motivingoRewardsQueryKey } from "~/api/queries/admin/useMotivingoRewards";

type DeleteRewardInput = {
  editionId: string;
  rewardId: string;
};

export function useDeleteReward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ editionId, rewardId }: DeleteRewardInput) => {
      const response = await ApiClient.instance.delete(
        `/api/motivingo/editions/${editionId}/rewards/${rewardId}`,
      );
      return response.data;
    },
    onSuccess: (_, { editionId }) => {
      queryClient.invalidateQueries({ queryKey: motivingoRewardsQueryKey(editionId) });
    },
  });
}

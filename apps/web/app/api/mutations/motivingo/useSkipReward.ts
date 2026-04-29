import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { ACTIVE_EDITION_QUERY_KEY } from "~/api/queries/useActiveEdition";

export function useSkipReward() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rewardId: string) => {
      const response = await ApiClient.instance.post(
        `/api/motivingo/me/rewards/${rewardId}/skip`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACTIVE_EDITION_QUERY_KEY });
    },
  });
}

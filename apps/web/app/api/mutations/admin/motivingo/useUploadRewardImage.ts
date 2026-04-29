import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { motivingoRewardsQueryKey } from "~/api/queries/admin/useMotivingoRewards";

type UploadRewardImageInput = {
  editionId: string;
  rewardId: string;
  file: File;
};

export function useUploadRewardImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ editionId, rewardId, file }: UploadRewardImageInput) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await ApiClient.instance.post(
        `/api/motivingo/editions/${editionId}/rewards/${rewardId}/image`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      return response.data;
    },
    onSuccess: (_, { editionId }) => {
      queryClient.invalidateQueries({ queryKey: motivingoRewardsQueryKey(editionId) });
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";

export function useAddComment(transactionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: string) => {
      const response = await ApiClient.instance.post(
        `/api/motivingo/forum/${transactionId}/comments`,
        { content },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["motivingo", "forum", transactionId, "comments"],
      });
    },
  });
}

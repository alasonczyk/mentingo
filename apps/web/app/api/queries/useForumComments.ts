import { useQuery } from "@tanstack/react-query";

import { ApiClient } from "../api-client";

export function useForumComments(transactionId: string) {
  return useQuery({
    queryKey: ["motivingo", "forum", transactionId, "comments"],
    queryFn: async () => {
      const response = await ApiClient.instance.get(
        `/api/motivingo/forum/${transactionId}/comments`,
      );
      return response.data;
    },
    select: (data: any) => data?.data ?? [],
    staleTime: 1000 * 30,
  });
}

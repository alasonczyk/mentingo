import { useInfiniteQuery } from "@tanstack/react-query";

import { ApiClient } from "../api-client";

export function useForumFeed() {
  return useInfiniteQuery({
    queryKey: ["motivingo", "forum"],
    queryFn: async ({ pageParam }) => {
      const params = pageParam ? { cursor: pageParam } : {};
      const response = await ApiClient.instance.get("/api/motivingo/forum", { params });
      return response.data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: any) => lastPage?.data?.nextCursor ?? undefined,
    staleTime: 1000 * 30,
  });
}

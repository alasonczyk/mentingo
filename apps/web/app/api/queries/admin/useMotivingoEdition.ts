import { queryOptions, useQuery } from "@tanstack/react-query";

import { ApiClient } from "../../api-client";

export const motivingoEditionQueryKey = (editionId: string) => [
  "admin",
  "motivingo",
  "editions",
  editionId,
];

export const motivingoEditionQueryOptions = (editionId: string) =>
  queryOptions({
    queryKey: motivingoEditionQueryKey(editionId),
    queryFn: async () => {
      const response = await ApiClient.instance.get(`/api/motivingo/editions/${editionId}`);
      return response.data;
    },
  });

export function useMotivingoEdition(editionId: string) {
  return useQuery({
    ...motivingoEditionQueryOptions(editionId),
    select: (data: any) => data?.data,
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { MOTIVINGO_EDITIONS_QUERY_KEY } from "~/api/queries/admin/useMotivingoEditions";
import { motivingoEditionQueryKey } from "~/api/queries/admin/useMotivingoEdition";

type UpdateEditionInput = {
  editionId: string;
  name?: string;
  startDate?: string;
  endDate?: string;
};

export function useUpdateEdition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ editionId, ...data }: UpdateEditionInput) => {
      const response = await ApiClient.instance.patch(
        `/api/motivingo/editions/${editionId}`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, { editionId }) => {
      queryClient.invalidateQueries({ queryKey: MOTIVINGO_EDITIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: motivingoEditionQueryKey(editionId) });
    },
  });
}

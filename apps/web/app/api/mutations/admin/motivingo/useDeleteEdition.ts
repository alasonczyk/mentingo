import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { MOTIVINGO_EDITIONS_QUERY_KEY } from "~/api/queries/admin/useMotivingoEditions";

export function useDeleteEdition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (editionId: string) => {
      const response = await ApiClient.instance.delete(`/api/motivingo/editions/${editionId}`);
      return response.data;
    },
    onSuccess: (_, editionId) => {
      queryClient.invalidateQueries({ queryKey: MOTIVINGO_EDITIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "motivingo", "editions", editionId] });
      queryClient.invalidateQueries({ queryKey: ["motivingo"] });
    },
  });
}

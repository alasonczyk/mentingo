import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { MOTIVINGO_EDITIONS_QUERY_KEY } from "~/api/queries/admin/useMotivingoEditions";

type CreateEditionInput = {
  name: string;
  startDate: string;
  endDate: string;
};

export function useCreateEdition() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEditionInput) => {
      const response = await ApiClient.instance.post("/api/motivingo/editions", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MOTIVINGO_EDITIONS_QUERY_KEY });
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ApiClient } from "~/api/api-client";
import { MOTIVINGO_SETTINGS_QUERY_KEY } from "~/api/queries/admin/useMotivingoSettings";
import { motivingoStatusQueryOptions } from "~/api/queries/useMotivingoStatus";

export function useToggleMotivingo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await ApiClient.instance.patch("/api/motivingo/settings");
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MOTIVINGO_SETTINGS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: motivingoStatusQueryOptions.queryKey });
    },
  });
}

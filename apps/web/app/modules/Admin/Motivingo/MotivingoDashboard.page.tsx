import { isAxiosError } from "axios";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useCreateEdition } from "~/api/mutations/admin/motivingo/useCreateEdition";
import { useDeleteEdition } from "~/api/mutations/admin/motivingo/useDeleteEdition";
import { useToggleMotivingo } from "~/api/mutations/admin/motivingo/useToggleMotivingo";
import { useMotivingoEditions } from "~/api/queries/admin/useMotivingoEditions";
import { useMotivingoSettings } from "~/api/queries/admin/useMotivingoSettings";
import { PageWrapper } from "~/components/PageWrapper";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";

import { EditionCard } from "./components/EditionCard";
import { EditionFormDialog } from "./components/EditionFormDialog";
import { MotivingoToggle } from "./components/MotivingoToggle";

export default function MotivingoDashboardPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { data: settings, isLoading: settingsLoading } = useMotivingoSettings();
  const { data: editions = [], isLoading: editionsLoading } = useMotivingoEditions();
  const toggleMutation = useToggleMotivingo();
  const createEditionMutation = useCreateEdition();
  const deleteEditionMutation = useDeleteEdition();

  const handleToggle = async () => {
    try {
      await toggleMutation.mutateAsync();
    } catch {
      toast({
        title: t("common.errorTitle"),
        description: t("motivingo.admin.toggleError"),
        variant: "destructive",
      });
    }
  };

  const handleDeleteEdition = async (editionId: string) => {
    try {
      await deleteEditionMutation.mutateAsync(editionId);
      toast({ title: t("motivingo.admin.editionDeleted") });
    } catch {
      toast({
        title: t("common.errorTitle"),
        description: t("motivingo.admin.editionDeleteError"),
        variant: "destructive",
      });
    }
  };

  const handleCreateEdition = async (data: {
    name: string;
    startDate: string;
    endDate: string;
  }) => {
    console.log("[Motivingo] create edition payload", data);

    try {
      await createEditionMutation.mutateAsync(data);
      toast({
        title: t("motivingo.admin.editionCreated"),
      });
    } catch (error) {
      console.error("[Motivingo] create edition failed", {
        error,
        response: isAxiosError(error) ? error.response?.data : undefined,
        status: isAxiosError(error) ? error.response?.status : undefined,
      });

      toast({
        title: t("common.errorTitle"),
        description: t("motivingo.admin.editionCreateError"),
        variant: "destructive",
      });
    }
  };

  return (
    <PageWrapper className="max-w-4xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Motivingo</h1>
          <p className="mt-1 text-sm text-gray-600">
            {t("motivingo.admin.description")}
          </p>
        </div>

        <MotivingoToggle
          enabled={settings?.motivingoEnabled ?? false}
          onToggle={handleToggle}
          isLoading={toggleMutation.isPending || settingsLoading}
        />

        {settings?.motivingoEnabled && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                {t("motivingo.admin.editions")}
              </h2>
              <EditionFormDialog
                trigger={
                  <Button size="sm" className="gap-1.5">
                    <Plus className="size-4" />
                    {t("motivingo.admin.addEdition")}
                  </Button>
                }
                onSubmit={handleCreateEdition}
              />
            </div>

            {editionsLoading ? (
              <div className="text-sm text-gray-500">
                {t("common.loading")}
              </div>
            ) : editions.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
                <p className="text-sm text-gray-500">
                  {t("motivingo.admin.noEditions")}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {editions.map((edition: any) => (
                  <EditionCard
                    key={edition.id}
                    edition={edition}
                    onDelete={() => handleDeleteEdition(edition.id)}
                    isDeleting={deleteEditionMutation.isPending}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}

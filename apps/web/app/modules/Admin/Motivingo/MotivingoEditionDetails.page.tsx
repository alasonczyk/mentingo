import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "@remix-run/react";
import { format } from "date-fns";

import { useCreateReward } from "~/api/mutations/admin/motivingo/useCreateReward";
import { useDeleteEdition } from "~/api/mutations/admin/motivingo/useDeleteEdition";
import { useDeleteReward } from "~/api/mutations/admin/motivingo/useDeleteReward";
import { useUpdateEdition } from "~/api/mutations/admin/motivingo/useUpdateEdition";
import { useUpdateReward } from "~/api/mutations/admin/motivingo/useUpdateReward";
import { useUploadRewardImage } from "~/api/mutations/admin/motivingo/useUploadRewardImage";
import { useMotivingoEdition } from "~/api/queries/admin/useMotivingoEdition";
import { useMotivingoRewards } from "~/api/queries/admin/useMotivingoRewards";
import { PageWrapper } from "~/components/PageWrapper";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { useToast } from "~/components/ui/use-toast";

import { AdminPointsHistory } from "./components/AdminPointsHistory";
import { EditionFormDialog } from "./components/EditionFormDialog";
import { RewardCard } from "./components/RewardCard";
import { RewardFormDialog } from "./components/RewardFormDialog";
import { getEditionStatus } from "./motivingo.types";

const statusConfig = {
  upcoming: { label: "Nadchodząca", className: "bg-blue-100 text-blue-800" },
  active: { label: "Aktywna", className: "bg-green-100 text-green-800" },
  finished: { label: "Zakończona", className: "bg-gray-100 text-gray-600" },
} as const;

export default function MotivingoEditionDetailsPage() {
  const { editionId } = useParams<{ editionId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();

  const { data: edition, isLoading: editionLoading } = useMotivingoEdition(editionId!);
  const { data: rewards = [], isLoading: rewardsLoading } = useMotivingoRewards(editionId!);

  const updateEditionMutation = useUpdateEdition();
  const deleteEditionMutation = useDeleteEdition();
  const createRewardMutation = useCreateReward();
  const updateRewardMutation = useUpdateReward();
  const uploadRewardImageMutation = useUploadRewardImage();
  const deleteRewardMutation = useDeleteReward();

  const handleUpdateEdition = async (data: {
    name: string;
    startDate: string;
    endDate: string;
  }) => {
    try {
      await updateEditionMutation.mutateAsync({ editionId: editionId!, ...data });
      toast({ title: t("motivingo.admin.editionUpdated") });
    } catch {
      toast({
        title: t("common.errorTitle"),
        variant: "destructive",
      });
    }
  };

  const handleDeleteEdition = async () => {
    try {
      await deleteEditionMutation.mutateAsync(editionId!);
      toast({ title: t("motivingo.admin.editionDeleted") });
      navigate("/admin/motivingo");
    } catch {
      toast({
        title: t("common.errorTitle"),
        description: t("motivingo.admin.editionDeleteError"),
        variant: "destructive",
      });
    }
  };

  const handleCreateReward = async (data: {
    name: string;
    pointsThreshold: number;
    displayOrder: number;
    imageUrl?: string | null;
    imageFile?: File | null;
  }) => {
    try {
      const { imageFile, ...rewardData } = data;
      const response = await createRewardMutation.mutateAsync({
        editionId: editionId!,
        ...rewardData,
      });
      const rewardId = response?.data?.id;

      if (imageFile && rewardId) {
        await uploadRewardImageMutation.mutateAsync({
          editionId: editionId!,
          rewardId,
          file: imageFile,
        });
      }

      toast({ title: t("motivingo.admin.rewardCreated") });
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  const handleUpdateReward = async (
    rewardId: string,
    data: {
      name?: string;
      pointsThreshold?: number;
      displayOrder?: number;
      imageUrl?: string | null;
      imageFile?: File | null;
    },
  ) => {
    try {
      const { imageFile, ...rewardData } = data;
      await updateRewardMutation.mutateAsync({ editionId: editionId!, rewardId, ...rewardData });

      if (imageFile) {
        await uploadRewardImageMutation.mutateAsync({
          editionId: editionId!,
          rewardId,
          file: imageFile,
        });
      }

      toast({ title: t("motivingo.admin.rewardUpdated") });
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  const handleDeleteReward = async (rewardId: string) => {
    try {
      await deleteRewardMutation.mutateAsync({ editionId: editionId!, rewardId });
      toast({ title: t("motivingo.admin.rewardDeleted") });
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  if (editionLoading) {
    return (
      <PageWrapper>
        <p className="text-sm text-gray-500">{t("common.loading")}</p>
      </PageWrapper>
    );
  }

  if (!edition) {
    return (
      <PageWrapper>
        <p className="text-sm text-gray-500">{t("motivingo.admin.editionNotFound")}</p>
      </PageWrapper>
    );
  }

  const status = getEditionStatus(edition);
  const { label, className } = statusConfig[status];

  return (
    <PageWrapper className="max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link to="/admin/motivingo">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="flex flex-1 items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{edition.name}</h1>
            <Badge className={className}>{label}</Badge>
          </div>
          <EditionFormDialog
            edition={edition}
            trigger={
              <Button variant="outline" size="sm">
                {t("common.edit")}
              </Button>
            }
            onSubmit={handleUpdateEdition}
          />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-red-500 hover:text-red-700"
                disabled={deleteEditionMutation.isPending}
              >
                <Trash2 className="size-4" />
                {t("common.button.delete")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("motivingo.admin.deleteEditionTitle")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("motivingo.admin.deleteEditionDescription")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 text-white hover:bg-red-700"
                  onClick={handleDeleteEdition}
                >
                  {t("common.button.delete")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <p className="text-sm text-gray-600">
          {format(new Date(edition.startDate), "dd.MM.yyyy")} –{" "}
          {format(new Date(edition.endDate), "dd.MM.yyyy")}
        </p>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              {t("motivingo.admin.rewards")}
            </h2>
            <RewardFormDialog
              trigger={
                <Button size="sm" className="gap-1.5">
                  <Plus className="size-4" />
                  {t("motivingo.admin.addReward")}
                </Button>
              }
              onSubmit={handleCreateReward}
            />
          </div>

          {rewardsLoading ? (
            <p className="text-sm text-gray-500">{t("common.loading")}</p>
          ) : rewards.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
              <p className="text-sm text-gray-500">
                {t("motivingo.admin.noRewards")}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rewards.map((reward: any, idx: number) => (
                <RewardCard
                  key={reward.id}
                  reward={reward}
                  position={idx + 1}
                  hasWinner={false}
                  onUpdate={(data) => handleUpdateReward(reward.id, data)}
                  onDelete={() => handleDeleteReward(reward.id)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">
            {t("motivingo.admin.pointsHistory")}
          </h2>
          <AdminPointsHistory editionId={editionId!} />
        </div>
      </div>
    </PageWrapper>
  );
}

import { useTranslation } from "react-i18next";

import { useClaimReward } from "~/api/mutations/motivingo/useClaimReward";
import { useSkipReward } from "~/api/mutations/motivingo/useSkipReward";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { useToast } from "~/components/ui/use-toast";

type PendingDecision = {
  rewardId: string;
  rewardName: string;
  imageUrl: string | null;
  nextReward: { id: string; name: string; pointsThreshold: number } | null;
};

type Props = {
  decision: PendingDecision;
};

export function RewardDecisionDialog({ decision }: Props) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const claimMutation = useClaimReward();
  const skipMutation = useSkipReward();

  const isOpen = true;

  const handleClaim = async () => {
    try {
      await claimMutation.mutateAsync(decision.rewardId);
      toast({
        title: t("motivingo.rewardClaimed"),
        description: decision.rewardName,
      });
    } catch {
      toast({
        title: t("common.errorTitle"),
        variant: "destructive",
      });
    }
  };

  const handleSkip = async () => {
    try {
      await skipMutation.mutateAsync(decision.rewardId);
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  const isLoading = claimMutation.isPending || skipMutation.isPending;

  return (
    <Dialog open={isOpen}>
      <DialogContent className="max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            🏆 {t("motivingo.congratulations")}
          </DialogTitle>
          <DialogDescription className="text-center">
            {t("motivingo.reachedThreshold")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {decision.imageUrl && (
            <img
              src={decision.imageUrl}
              alt={decision.rewardName}
              className="mx-auto h-40 w-40 rounded-full object-cover shadow-lg"
            />
          )}
          <p className="text-center text-lg font-semibold">{decision.rewardName}</p>

          {decision.nextReward && (
            <p className="text-center text-sm text-gray-500">
              {t(
                "motivingo.nextRewardHint",
                {
                  name: decision.nextReward.name,
                  points: decision.nextReward.pointsThreshold,
                },
              )}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Button onClick={handleClaim} disabled={isLoading} className="w-full">
            {t("motivingo.claimRewardFull")}
          </Button>
          {decision.nextReward && (
            <Button
              onClick={handleSkip}
              disabled={isLoading}
              variant="ghost"
              className="w-full text-gray-600"
            >
              {t("motivingo.playOn")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

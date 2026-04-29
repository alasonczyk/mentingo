import { useTranslation } from "react-i18next";

import { useClaimReward } from "~/api/mutations/motivingo/useClaimReward";
import { useToast } from "~/components/ui/use-toast";

import { RewardPodiumCard } from "./RewardPodiumCard";

type Reward = {
  id: string;
  name: string;
  imageUrl: string | null;
  pointsThreshold: number;
  displayOrder: number;
  winner: {
    id: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
  currentUserClaimStatus: "pending_decision" | "claimed" | "skipped" | null;
  canClaim: boolean;
  canSkip: boolean;
  nextReward: { id: string; name: string; pointsThreshold: number } | null;
};

type PodiumViewProps = {
  rewards: Reward[];
  userPoints: number;
};

export function PodiumView({ rewards, userPoints }: PodiumViewProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const claimMutation = useClaimReward();

  const handleClaim = async (rewardId: string, rewardName: string) => {
    try {
      await claimMutation.mutateAsync(rewardId);
      toast({
        title: t("motivingo.rewardClaimed"),
        description: rewardName,
      });
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  if (rewards.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-12 text-gray-400">
        <span className="text-5xl">🏆</span>
        <p className="text-sm">{t("motivingo.noRewards")}</p>
      </div>
    );
  }

  const top3 = rewards.slice(0, 3);
  const rest = rewards.slice(3);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-center gap-4 pt-6">
        {top3.map((reward, idx) => (
          <RewardPodiumCard
            key={reward.id}
            reward={reward}
            position={idx + 1}
            userPoints={userPoints}
            onClaim={
              reward.canClaim ? () => handleClaim(reward.id, reward.name) : undefined
            }
          />
        ))}
      </div>

      {rest.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-600">
            {t("motivingo.moreRewards")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {rest.map((reward) => (
              <div
                key={reward.id}
                className={`flex items-center gap-3 rounded-lg border p-3 shadow-sm
                  ${reward.winner ? "border-gray-200 opacity-60 grayscale" : "border-gray-200 bg-white"}
                `}
              >
                {reward.imageUrl ? (
                  <img
                    src={reward.imageUrl}
                    alt={reward.name}
                    className="size-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-2xl">
                    🎁
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold">{reward.name}</p>
                  <p className="text-xs text-gray-500">{reward.pointsThreshold} pkt</p>
                  {reward.winner && (
                    <p className="text-xs text-gray-400">
                      {reward.winner.firstName} {reward.winner.lastName}
                    </p>
                  )}
                </div>
                {reward.canClaim && (
                  <button
                    onClick={() => handleClaim(reward.id, reward.name)}
                    disabled={claimMutation.isPending}
                    className="shrink-0 rounded-md bg-primary px-3 py-1 text-xs text-white hover:bg-primary/90 disabled:opacity-50"
                  >
                    {t("motivingo.claimReward")}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

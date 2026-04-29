import { Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";

type Winner = {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
};

type RewardPodiumCardProps = {
  reward: {
    id: string;
    name: string;
    imageUrl: string | null;
    pointsThreshold: number;
    winner: Winner | null;
    currentUserClaimStatus: "pending_decision" | "claimed" | "skipped" | null;
    canClaim: boolean;
  };
  position: number;
  userPoints: number;
  onClaim?: () => void;
};

const positionStyles = {
  1: "order-2 z-10 scale-110",
  2: "order-1",
  3: "order-3",
} as const;

const podiumHeights = {
  1: "h-24",
  2: "h-16",
  3: "h-12",
} as const;

const podiumColors = {
  1: "bg-yellow-400",
  2: "bg-gray-300",
  3: "bg-amber-600",
} as const;

const trophyColors = {
  1: "text-yellow-500",
  2: "text-gray-400",
  3: "text-amber-600",
} as const;

export function RewardPodiumCard({ reward, position, userPoints, onClaim }: RewardPodiumCardProps) {
  const { t } = useTranslation();
  const pos = Math.min(position, 3) as 1 | 2 | 3;
  const isClaimed = !!reward.winner;
  const isOwnClaim = reward.currentUserClaimStatus === "claimed";
  const isPendingDecision = reward.currentUserClaimStatus === "pending_decision";
  const canAfford = userPoints >= reward.pointsThreshold;

  return (
    <div className={`flex flex-col items-center gap-2 ${positionStyles[pos]}`}>
      <div
        className={`relative flex flex-col items-center rounded-xl border-2 p-4 shadow-md transition-all
          ${isClaimed && !isOwnClaim ? "border-gray-200 opacity-60 grayscale" : "border-primary/20"}
          ${isOwnClaim ? "border-yellow-400 bg-yellow-50" : "bg-white"}
          ${isPendingDecision ? "animate-pulse border-green-400 bg-green-50" : ""}
          w-36
        `}
      >
        <Trophy className={`mb-1 size-5 ${trophyColors[pos]}`} />

        {reward.imageUrl ? (
          <img
            src={reward.imageUrl}
            alt={reward.name}
            className={`size-20 rounded-full object-cover shadow ${isClaimed && !isOwnClaim ? "grayscale" : ""}`}
          />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-full bg-gray-100 text-4xl">
            🎁
          </div>
        )}

        <p className="mt-2 text-center text-sm font-semibold leading-tight">{reward.name}</p>
        <p className="text-xs text-gray-500">{reward.pointsThreshold} pkt</p>

        {isClaimed && (
          <div className="mt-1 text-center">
            <Badge variant="secondary" className="text-xs">
              {isOwnClaim
                ? t("motivingo.youWon")
                : `${reward.winner!.firstName} ${reward.winner!.lastName}`}
            </Badge>
          </div>
        )}

        {!isClaimed && reward.canClaim && onClaim && (
          <Button
            size="sm"
            className="mt-2 h-7 text-xs"
            onClick={onClaim}
          >
            {t("motivingo.claimReward")}
          </Button>
        )}

        {!isClaimed && !canAfford && (
          <p className="mt-1 text-center text-xs text-gray-400">
            {t("motivingo.needMore", {
              points: reward.pointsThreshold - userPoints,
            })}
          </p>
        )}
      </div>

      <div
        className={`w-24 rounded-t-lg ${podiumColors[pos]} ${podiumHeights[pos]} flex items-center justify-center`}
      >
        <span className="text-2xl font-bold text-white">{pos}</span>
      </div>
    </div>
  );
}

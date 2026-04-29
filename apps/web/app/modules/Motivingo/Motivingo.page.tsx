import { PERMISSIONS } from "@repo/shared";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useActiveEdition } from "~/api/queries/useActiveEdition";
import { useCurrentUser } from "~/api/queries/useCurrentUser";
import { PageWrapper } from "~/components/PageWrapper";

import { PointsAnimation } from "./components/PointsAnimation";
import { PointsHistory } from "./components/PointsHistory";
import { PodiumView } from "./components/PodiumView";
import { RewardDecisionDialog } from "./components/RewardDecisionDialog";
import { UserPointsPanel } from "./components/UserPointsPanel";

export default function MotivingoPage() {
  const { t } = useTranslation();
  const { data: activeEdition, isLoading } = useActiveEdition();
  const { data: currentUser, isLoading: isCurrentUserLoading } = useCurrentUser();
  const [animationPoints, setAnimationPoints] = useState<number | null>(null);

  if (isLoading || isCurrentUserLoading) {
    return (
      <PageWrapper>
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      </PageWrapper>
    );
  }

  if (!activeEdition) {
    return (
      <PageWrapper>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <span className="text-6xl">🏆</span>
          <h1 className="text-xl font-bold text-gray-700">
            {t("motivingo.noActiveEdition")}
          </h1>
          <p className="text-sm text-gray-400">
            {t("motivingo.noActiveEditionDesc")}
          </p>
        </div>
      </PageWrapper>
    );
  }

  const { edition, userPoints, rewards, pendingRewardDecision } = activeEdition as {
    edition: { id: string; name: string; startDate: string; endDate: string };
    userPoints: { totalPoints: number };
    rewards: any[];
    pendingRewardDecision: any | null;
  };

  const nextUnclaimedReward = rewards.find(
    (r) => !r.winner && r.pointsThreshold > userPoints.totalPoints,
  );
  const isMotivingoAdmin = Boolean(
    currentUser?.permissions?.includes(PERMISSIONS.MOTIVINGO_MANAGE),
  );

  return (
    <PageWrapper className="max-w-3xl">
      <PointsAnimation points={animationPoints} onComplete={() => setAnimationPoints(null)} />

      {pendingRewardDecision && (
        <RewardDecisionDialog decision={pendingRewardDecision} />
      )}

      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            🏆 {edition.name}
          </h1>
        </div>

        {!isMotivingoAdmin && (
          <UserPointsPanel
            totalPoints={userPoints.totalPoints}
            nextRewardThreshold={nextUnclaimedReward?.pointsThreshold ?? null}
            nextRewardName={nextUnclaimedReward?.name ?? null}
          />
        )}

        <PodiumView rewards={rewards} userPoints={userPoints.totalPoints} />

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-800">
            {t("motivingo.pointsHistory")}
          </h2>
          <PointsHistory editionId={edition.id} />
        </div>
      </div>
    </PageWrapper>
  );
}

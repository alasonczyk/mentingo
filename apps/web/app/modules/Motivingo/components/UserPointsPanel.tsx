import { useTranslation } from "react-i18next";

import { Progress } from "~/components/ui/progress";

type UserPointsPanelProps = {
  totalPoints: number;
  nextRewardThreshold: number | null;
  nextRewardName: string | null;
};

export function UserPointsPanel({
  totalPoints,
  nextRewardThreshold,
  nextRewardName,
}: UserPointsPanelProps) {
  const { t } = useTranslation();

  const progressPercent =
    nextRewardThreshold && nextRewardThreshold > 0
      ? Math.min(100, Math.round((totalPoints / nextRewardThreshold) * 100))
      : 100;

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-gray-600">
          {t("motivingo.yourPoints")}
        </h2>
        <span className="text-3xl font-bold text-primary">{totalPoints}</span>
      </div>

      {nextRewardThreshold && nextRewardName ? (
        <div className="mt-4 space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>{t("motivingo.progress")}: {nextRewardName}</span>
            <span>
              {totalPoints} / {nextRewardThreshold}
            </span>
          </div>
          <Progress value={progressPercent} className="h-2" />
          {totalPoints < nextRewardThreshold && (
            <p className="text-xs text-gray-400">
              {t("motivingo.pointsLeft", {
                count: nextRewardThreshold - totalPoints,
              })}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-2 text-xs text-gray-400">
          {t("motivingo.allRewardsClaimed")}
        </p>
      )}
    </div>
  );
}

import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import { useUserPointsHistory } from "~/api/queries/useUserPointsHistory";

type PointsHistoryProps = {
  editionId: string;
};

const actionLabels: Record<string, string> = {
  course_completed: "Ukończono kurs",
  quiz_completed: "Ukończono quiz",
};

export function PointsHistory({ editionId }: PointsHistoryProps) {
  const { t } = useTranslation();
  const { data: transactions = [], isLoading } = useUserPointsHistory(editionId);
  const transactionItems = Array.isArray(transactions) ? transactions : [];

  if (isLoading) {
    return (
      <p className="text-sm text-gray-400">{t("common.loading")}</p>
    );
  }

  if (transactionItems.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center">
        <p className="text-sm text-gray-400">
          {t("motivingo.noPointsYet")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactionItems.map((tx: any) => (
        <div
          key={tx.id}
          className="flex items-center justify-between rounded-lg border bg-white px-4 py-3 shadow-sm"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {tx.sourceTitle ?? actionLabels[tx.action] ?? tx.action}
            </p>
            <p className="text-xs text-gray-400">
              {actionLabels[tx.action] ?? tx.action} ·{" "}
              {format(new Date(tx.createdAt), "dd.MM.yyyy HH:mm")}
            </p>
          </div>
          <span className="ml-3 shrink-0 font-bold text-green-600">+{tx.points}</span>
        </div>
      ))}
    </div>
  );
}

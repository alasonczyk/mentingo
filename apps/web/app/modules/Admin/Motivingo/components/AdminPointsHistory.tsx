import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import { useMotivingoPointsHistory } from "~/api/queries/admin/useMotivingoPointsHistory";
import { Button } from "~/components/ui/button";

type AdminPointsHistoryProps = {
  editionId: string;
};

type PointsHistoryItem = {
  id: string;
  userFirstName: string;
  userLastName: string;
  userAvatarUrl: string | null;
  action: "course_completed" | "quiz_completed";
  points: number;
  sourceTitle: string;
  createdAt: string;
};

const actionIcons: Record<string, string> = {
  course_completed: "🎓",
  quiz_completed: "📝",
};

const actionLabels: Record<string, string> = {
  course_completed: "motivingo.forum.courseCompleted",
  quiz_completed: "motivingo.forum.quizCompleted",
};

export function AdminPointsHistory({ editionId }: AdminPointsHistoryProps) {
  const { t } = useTranslation();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useMotivingoPointsHistory(editionId);

  const items: PointsHistoryItem[] =
    data?.pages.flatMap((page: any) => page?.data?.items ?? []) ?? [];

  if (isLoading) {
    return <p className="text-sm text-gray-500">{t("common.loading")}</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-500">
          {t("motivingo.admin.noPointsHistory")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="rounded-lg border bg-white p-4 shadow-sm">
          <div className="flex gap-3">
            {item.userAvatarUrl ? (
              <img
                src={item.userAvatarUrl}
                alt=""
                className="size-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                {item.userFirstName?.[0]}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
                <span className="font-semibold text-gray-900">
                  {item.userFirstName} {item.userLastName}
                </span>
                <span className="text-sm text-gray-500">
                  {t(actionLabels[item.action] ?? item.action)}
                </span>
                <span className="text-sm font-medium text-gray-700">
                  {item.sourceTitle}
                </span>
                <span className="text-xl">{actionIcons[item.action]}</span>
              </div>

              <div className="mt-1 flex items-center gap-3">
                <span className="font-bold text-green-600">+{item.points} pkt</span>
                <span className="text-xs text-gray-400">
                  {format(new Date(item.createdAt), "dd.MM.yyyy HH:mm")}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {hasNextPage && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage ? t("common.loading") : t("common.loadMore")}
          </Button>
        </div>
      )}
    </div>
  );
}

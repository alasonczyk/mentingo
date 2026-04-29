import { useTranslation } from "react-i18next";

import { useForumFeed } from "~/api/queries/useForumFeed";
import { Button } from "~/components/ui/button";

import { ForumFeedItem } from "./ForumFeedItem";

export function ForumFeed() {
  const { t } = useTranslation();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useForumFeed();

  const items = data?.pages.flatMap((page: any) => page?.data?.items ?? []) ?? [];

  if (isLoading) {
    return <p className="text-sm text-gray-400">{t("common.loading")}</p>;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center text-gray-400">
        <span className="text-5xl">💬</span>
        <p className="text-sm">
          {t("motivingo.forum.empty")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item: any) => (
        <ForumFeedItem key={item.id} item={item} />
      ))}

      {hasNextPage && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage
              ? t("common.loading")
              : t("common.loadMore")}
          </Button>
        </div>
      )}
    </div>
  );
}

import { format } from "date-fns";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";

import { CommentSection } from "./CommentSection";

type ForumFeedItemProps = {
  item: {
    id: string;
    userId: string;
    userFirstName: string;
    userLastName: string;
    userAvatarUrl: string | null;
    action: "course_completed" | "quiz_completed";
    points: number;
    sourceTitle: string;
    createdAt: string;
    commentsCount: number;
  };
};

const actionIcons: Record<string, string> = {
  course_completed: "🎓",
  quiz_completed: "📝",
};

const actionLabels: Record<string, string> = {
  course_completed: "ukończył(a) kurs",
  quiz_completed: "ukończył(a) quiz",
};

export function ForumFeedItem({ item }: ForumFeedItemProps) {
  const { t } = useTranslation();
  const [showComments, setShowComments] = useState(false);

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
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
              {actionLabels[item.action] ?? item.action}
            </span>
            <span className="text-sm font-medium text-gray-700">{item.sourceTitle}</span>
            <span className="text-xl">{actionIcons[item.action]}</span>
          </div>

          <div className="mt-1 flex items-center gap-3">
            <span className="font-bold text-green-600">+{item.points} pkt</span>
            <span className="text-xs text-gray-400">
              {format(new Date(item.createdAt), "dd.MM.yyyy HH:mm")}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="mt-2 h-7 gap-1.5 px-2 text-xs text-gray-500"
            onClick={() => setShowComments((v) => !v)}
          >
            <MessageCircle className="size-3.5" />
            {item.commentsCount > 0
              ? t("motivingo.forum.commentsCount", {
                  count: item.commentsCount,
                })
              : t("motivingo.forum.comment")}
          </Button>

          {showComments && <CommentSection transactionId={item.id} />}
        </div>
      </div>
    </div>
  );
}

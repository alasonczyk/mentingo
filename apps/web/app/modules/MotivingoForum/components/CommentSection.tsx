import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import { useForumComments } from "~/api/queries/useForumComments";

import { CommentForm } from "./CommentForm";

type CommentSectionProps = {
  transactionId: string;
};

export function CommentSection({ transactionId }: CommentSectionProps) {
  const { t } = useTranslation();
  const { data: comments = [], isLoading } = useForumComments(transactionId);

  return (
    <div className="space-y-3 border-t pt-3">
      {isLoading ? (
        <p className="text-xs text-gray-400">{t("common.loading")}</p>
      ) : comments.length === 0 ? (
        <p className="text-xs text-gray-400">
          {t("motivingo.forum.noComments")}
        </p>
      ) : (
        <div className="space-y-2">
          {comments.map((comment: any) => (
            <div key={comment.id} className="flex gap-2">
              {comment.userAvatarUrl ? (
                <img
                  src={comment.userAvatarUrl}
                  alt=""
                  className="size-6 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-500">
                  {comment.userFirstName?.[0]}
                </div>
              )}
              <div className="flex-1">
                <span className="text-xs font-semibold">
                  {comment.userFirstName} {comment.userLastName}
                </span>
                <span className="ml-2 text-xs text-gray-400">
                  {format(new Date(comment.createdAt), "dd.MM HH:mm")}
                </span>
                <p className="text-sm text-gray-700">{comment.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <CommentForm transactionId={transactionId} />
    </div>
  );
}

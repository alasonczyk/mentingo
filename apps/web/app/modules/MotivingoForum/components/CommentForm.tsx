import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAddComment } from "~/api/mutations/motivingo/useAddComment";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { useToast } from "~/components/ui/use-toast";

type CommentFormProps = {
  transactionId: string;
};

export function CommentForm({ transactionId }: CommentFormProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const mutation = useAddComment(transactionId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await mutation.mutateAsync(content.trim());
      setContent("");
    } catch {
      toast({ title: t("common.errorTitle"), variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t("motivingo.forum.addComment")}
        className="min-h-0 resize-none py-2 text-sm"
        rows={1}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e as any);
          }
        }}
      />
      <Button
        type="submit"
        size="sm"
        disabled={mutation.isPending || !content.trim()}
        className="shrink-0 self-end"
      >
        {t("common.send")}
      </Button>
    </form>
  );
}

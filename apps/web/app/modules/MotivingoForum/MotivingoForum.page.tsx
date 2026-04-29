import { useTranslation } from "react-i18next";

import { PageWrapper } from "~/components/PageWrapper";

import { ForumFeed } from "./components/ForumFeed";

export default function MotivingoForumPage() {
  const { t } = useTranslation();

  return (
    <PageWrapper className="max-w-2xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            💬 {t("motivingo.forum.title")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t("motivingo.forum.subtitle")}
          </p>
        </div>

        <ForumFeed />
      </div>
    </PageWrapper>
  );
}

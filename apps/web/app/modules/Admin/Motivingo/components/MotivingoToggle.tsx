import { useTranslation } from "react-i18next";

import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";

type Props = {
  enabled: boolean;
  onToggle: () => void;
  isLoading?: boolean;
};

export function MotivingoToggle({ enabled, onToggle, isLoading }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white p-4">
      <Switch
        id="motivingo-toggle"
        checked={enabled}
        onCheckedChange={onToggle}
        disabled={isLoading}
      />
      <Label htmlFor="motivingo-toggle" className="cursor-pointer text-sm font-medium">
        {enabled
          ? t("motivingo.admin.enabled")
          : t("motivingo.admin.disabled")}
      </Label>
    </div>
  );
}

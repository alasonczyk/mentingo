import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";

import { RewardFormDialog } from "./RewardFormDialog";

import type { MotivingoReward } from "../motivingo.types";

type Props = {
  reward: MotivingoReward;
  position: number;
  hasWinner: boolean;
  onUpdate: (data: {
    name?: string;
    pointsThreshold?: number;
    displayOrder?: number;
    imageUrl?: string | null;
    imageFile?: File | null;
  }) => Promise<void>;
  onDelete: () => Promise<void>;
};

export function RewardCard({ reward, position, hasWinner, onUpdate, onDelete }: Props) {
  const { t } = useTranslation();

  return (
    <Card className={hasWinner ? "opacity-60" : ""}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
              {position}
            </span>
            <CardTitle className="text-sm">{reward.name}</CardTitle>
          </div>
          <span className="text-sm font-semibold text-amber-600">{reward.pointsThreshold} pkt</span>
        </div>
      </CardHeader>
      {reward.imageUrl && (
        <CardContent className="pb-2">
          <img
            src={reward.imageUrl}
            alt={reward.name}
            className="h-32 w-full rounded-md object-cover"
          />
        </CardContent>
      )}
      {!hasWinner && (
        <CardFooter className="gap-2">
          <RewardFormDialog
            reward={reward}
            trigger={
              <Button variant="outline" size="sm">
                {t("common.edit")}
              </Button>
            }
            onSubmit={onUpdate}
          />
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-700"
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </CardFooter>
      )}
      {hasWinner && (
        <CardFooter>
          <p className="text-xs text-gray-500">{t("motivingo.admin.rewardClaimed")}</p>
        </CardFooter>
      )}
    </Card>
  );
}

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import ImageUploadInput from "~/components/FileUploadInput/ImageUploadInput";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

import type { MotivingoReward } from "../motivingo.types";

type RewardFormData = {
  name: string;
  pointsThreshold: number;
  displayOrder: number;
  imageUrl?: string | null;
  imageFile?: File | null;
};

type Props = {
  reward?: MotivingoReward;
  trigger: React.ReactNode;
  onSubmit: (data: RewardFormData) => Promise<void>;
};

export function RewardFormDialog({ reward, trigger, onSubmit }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState(reward?.name ?? "");
  const [points, setPoints] = useState(String(reward?.pointsThreshold ?? ""));
  const [order, setOrder] = useState(String(reward?.displayOrder ?? "0"));
  const [imageUrl, setImageUrl] = useState(reward?.imageUrl ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImageUrl(reward?.imageUrl ?? "");
  }, [reward?.imageUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageUpload = (file: File) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({
        name,
        pointsThreshold: Number(points),
        displayOrder: Number(order),
        imageUrl: reward ? undefined : null,
        imageFile,
      });
      setOpen(false);
      if (!reward) {
        setName("");
        setPoints("");
        setOrder("0");
        setImageUrl("");
        setImageFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {reward
              ? t("motivingo.admin.editReward")
              : t("motivingo.admin.addReward")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="reward-name">{t("motivingo.admin.rewardName")}</Label>
            <Input
              id="reward-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={1}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="reward-points">
              {t("motivingo.admin.pointsThreshold")}
            </Label>
            <Input
              id="reward-points"
              type="number"
              min={1}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="reward-order">
              {t("motivingo.admin.displayOrder")}
            </Label>
            <Input
              id="reward-order"
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="reward-image">
              {t("motivingo.admin.rewardImage")}
            </Label>
            <ImageUploadInput
              field={{ value: previewUrl ?? imageUrl }}
              handleImageUpload={handleImageUpload}
              isUploading={isLoading}
              imageUrl={previewUrl ?? imageUrl}
              fileInputRef={fileInputRef}
              inputId="reward-image"
              size="compact"
              accept=".png, .jpg, .jpeg, .svg"
              detailsText={t("motivingo.admin.rewardImageHelp")}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

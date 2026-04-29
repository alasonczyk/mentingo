import * as PopoverPrimitive from "@radix-ui/react-popover";
import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/Icon";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { cn } from "~/lib/utils";

import type { MotivingoEdition } from "../motivingo.types";

type Props = {
  edition?: MotivingoEdition;
  trigger: React.ReactNode;
  onSubmit: (data: { name: string; startDate: string; endDate: string }) => Promise<void>;
};

export function EditionFormDialog({ edition, trigger, onSubmit }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState(edition?.name ?? "");
  const [startDate, setStartDate] = useState(
    edition ? edition.startDate.split("T")[0] : "",
  );
  const [endDate, setEndDate] = useState(
    edition ? edition.endDate.split("T")[0] : "",
  );

  const currentYear = new Date().getFullYear();

  const getDateValue = (value: string) => {
    if (!value) return undefined;

    const parsedDate = parseISO(value);

    return isValid(parsedDate) ? parsedDate : undefined;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({
        name,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate + "T23:59:59").toISOString(),
      });
      setOpen(false);
      if (!edition) {
        setName("");
        setStartDate("");
        setEndDate("");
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
            {edition
              ? t("motivingo.admin.editEdition")
              : t("motivingo.admin.addEdition")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="edition-name">{t("motivingo.admin.editionName")}</Label>
            <Input
              id="edition-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={1}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edition-start">{t("motivingo.admin.startDate")}</Label>
            <PopoverPrimitive.Root>
              <PopoverPrimitive.Trigger asChild>
                <Button
                  id="edition-start"
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full justify-start gap-3 bg-white font-normal",
                    startDate
                      ? "text-neutral-900 hover:text-neutral-900"
                      : "text-neutral-500 hover:text-neutral-500",
                  )}
                >
                  <Icon name="Calendar" className="size-4 shrink-0 text-neutral-500" />
                  <span className="truncate text-left">
                    {startDate
                      ? format(parseISO(startDate), "dd.MM.yyyy")
                      : t("motivingo.admin.selectDate")}
                  </span>
                </Button>
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Content
                className="z-[60] w-auto rounded-lg border bg-popover p-2 text-popover-foreground shadow-md outline-none"
                align="start"
                sideOffset={4}
              >
                <Calendar
                  variant="default"
                  mode="single"
                  captionLayout="dropdown-buttons"
                  selected={getDateValue(startDate)}
                  onSelect={(date) => {
                    if (!date) return;

                    setStartDate(format(date, "yyyy-MM-dd"));
                  }}
                  initialFocus
                  weekStartsOn={1}
                  fromYear={currentYear - 1}
                  toYear={currentYear + 10}
                />
              </PopoverPrimitive.Content>
            </PopoverPrimitive.Root>
          </div>
          <div className="space-y-1">
            <Label htmlFor="edition-end">{t("motivingo.admin.endDate")}</Label>
            <PopoverPrimitive.Root>
              <PopoverPrimitive.Trigger asChild>
                <Button
                  id="edition-end"
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full justify-start gap-3 bg-white font-normal",
                    endDate
                      ? "text-neutral-900 hover:text-neutral-900"
                      : "text-neutral-500 hover:text-neutral-500",
                  )}
                >
                  <Icon name="Calendar" className="size-4 shrink-0 text-neutral-500" />
                  <span className="truncate text-left">
                    {endDate
                      ? format(parseISO(endDate), "dd.MM.yyyy")
                      : t("motivingo.admin.selectDate")}
                  </span>
                </Button>
              </PopoverPrimitive.Trigger>
              <PopoverPrimitive.Content
                className="z-[60] w-auto rounded-lg border bg-popover p-2 text-popover-foreground shadow-md outline-none"
                align="start"
                sideOffset={4}
              >
                <Calendar
                  variant="default"
                  mode="single"
                  captionLayout="dropdown-buttons"
                  selected={getDateValue(endDate)}
                  onSelect={(date) => {
                    if (!date) return;

                    setEndDate(format(date, "yyyy-MM-dd"));
                  }}
                  initialFocus
                  weekStartsOn={1}
                  fromYear={currentYear - 1}
                  toYear={currentYear + 10}
                />
              </PopoverPrimitive.Content>
            </PopoverPrimitive.Root>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading || !name || !startDate || !endDate}>
              {isLoading ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

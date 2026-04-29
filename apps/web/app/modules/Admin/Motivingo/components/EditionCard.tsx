import { Link } from "@remix-run/react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "~/components/ui/card";

import { getEditionStatus } from "../motivingo.types";

import type { MotivingoEdition } from "../motivingo.types";

type Props = {
  edition: MotivingoEdition;
  onDelete: () => Promise<void>;
  isDeleting?: boolean;
};

const statusConfig = {
  upcoming: { label: "Nadchodząca", className: "bg-blue-100 text-blue-800" },
  active: { label: "Aktywna", className: "bg-green-100 text-green-800" },
  finished: { label: "Zakończona", className: "bg-gray-100 text-gray-600" },
} as const;

export function EditionCard({ edition, onDelete, isDeleting = false }: Props) {
  const { t } = useTranslation();
  const status = getEditionStatus(edition);
  const { label, className } = statusConfig[status];

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{edition.name}</CardTitle>
          <Badge className={className}>{label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2 text-sm text-gray-600">
        <p>
          {format(new Date(edition.startDate), "dd.MM.yyyy")} –{" "}
          {format(new Date(edition.endDate), "dd.MM.yyyy")}
        </p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={`/admin/motivingo/editions/${edition.id}`}>
            {t("motivingo.admin.viewEdition")}
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-500 hover:text-red-700"
              disabled={isDeleting}
            >
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("motivingo.admin.deleteEditionTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t("motivingo.admin.deleteEditionDescription")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={onDelete}
              >
                {t("common.button.delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}

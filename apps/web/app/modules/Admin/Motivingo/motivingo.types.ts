export type MotivingoEdition = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
};

export type MotivingoReward = {
  id: string;
  editionId: string;
  name: string;
  imageUrl: string | null;
  pointsThreshold: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type EditionStatus = "upcoming" | "active" | "finished";

export const getEditionStatus = (edition: MotivingoEdition): EditionStatus => {
  const now = new Date();
  const start = new Date(edition.startDate);
  const end = new Date(edition.endDate);

  if (now < start) return "upcoming";
  if (now > end) return "finished";
  return "active";
};

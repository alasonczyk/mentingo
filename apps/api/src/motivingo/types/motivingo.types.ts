import type { UUIDType } from "src/common";

export type MotivingoEdition = {
  id: UUIDType;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
};

export type MotivingoReward = {
  id: UUIDType;
  editionId: UUIDType;
  name: string;
  imageUrl: string | null;
  pointsThreshold: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type RewardClaimStatus = "pending_decision" | "claimed" | "skipped";

export type RewardWithStatus = MotivingoReward & {
  winner: {
    id: UUIDType;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
  currentUserClaimStatus: RewardClaimStatus | null;
  canClaim: boolean;
  canSkip: boolean;
  nextReward: { id: UUIDType; name: string; pointsThreshold: number } | null;
};

export type PendingRewardDecision = {
  rewardId: UUIDType;
  rewardName: string;
  imageUrl: string | null;
  nextReward: { id: UUIDType; name: string; pointsThreshold: number } | null;
};

export type ActiveEditionResponse = {
  edition: MotivingoEdition;
  userPoints: { totalPoints: number };
  rewards: RewardWithStatus[];
  pendingRewardDecision: PendingRewardDecision | null;
};

export type PointsAwardedResult = {
  pointsAwarded: number;
  totalPoints: number;
  pendingRewardDecision: PendingRewardDecision | null;
};

export type ForumFeedItem = {
  id: UUIDType;
  userId: UUIDType;
  userFirstName: string;
  userLastName: string;
  userAvatarUrl: string | null;
  action: "course_completed" | "quiz_completed";
  points: number;
  sourceTitle: string;
  createdAt: string;
  commentsCount: number;
};

export type ForumComment = {
  id: UUIDType;
  userId: UUIDType;
  userFirstName: string;
  userLastName: string;
  userAvatarUrl: string | null;
  content: string;
  createdAt: string;
};

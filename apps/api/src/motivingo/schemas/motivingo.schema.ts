import { Type } from "@sinclair/typebox";

import { UUIDSchema } from "src/common";

import type { Static } from "@sinclair/typebox";

export const createEditionSchema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  startDate: Type.String({ minLength: 1 }),
  endDate: Type.String({ minLength: 1 }),
});

export const updateEditionSchema = Type.Partial(createEditionSchema);

export const createRewardSchema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 }),
  pointsThreshold: Type.Integer({ minimum: 1 }),
  displayOrder: Type.Optional(Type.Integer({ minimum: 0 })),
  imageUrl: Type.Optional(Type.Union([Type.String({ maxLength: 500 }), Type.Null()])),
});

export const updateRewardSchema = Type.Partial(createRewardSchema);

export const forumCommentSchema = Type.Object({
  content: Type.String({ minLength: 1, maxLength: 1000 }),
});

export const editionResponseSchema = Type.Object({
  id: UUIDSchema,
  name: Type.String(),
  startDate: Type.String(),
  endDate: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const rewardResponseSchema = Type.Object({
  id: UUIDSchema,
  editionId: UUIDSchema,
  name: Type.String(),
  imageUrl: Type.Union([Type.String(), Type.Null()]),
  pointsThreshold: Type.Integer(),
  displayOrder: Type.Integer(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const rewardWithStatusSchema = Type.Object({
  id: UUIDSchema,
  editionId: UUIDSchema,
  name: Type.String(),
  imageUrl: Type.Union([Type.String(), Type.Null()]),
  pointsThreshold: Type.Integer(),
  displayOrder: Type.Integer(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  winner: Type.Union([
    Type.Object({
      id: UUIDSchema,
      firstName: Type.String(),
      lastName: Type.String(),
      avatarUrl: Type.Union([Type.String(), Type.Null()]),
    }),
    Type.Null(),
  ]),
  currentUserClaimStatus: Type.Union([
    Type.Literal("pending_decision"),
    Type.Literal("claimed"),
    Type.Literal("skipped"),
    Type.Null(),
  ]),
  canClaim: Type.Boolean(),
  canSkip: Type.Boolean(),
  nextReward: Type.Union([
    Type.Object({
      id: UUIDSchema,
      name: Type.String(),
      pointsThreshold: Type.Integer(),
    }),
    Type.Null(),
  ]),
});

export const pendingRewardDecisionSchema = Type.Union([
  Type.Object({
    rewardId: UUIDSchema,
    rewardName: Type.String(),
    imageUrl: Type.Union([Type.String(), Type.Null()]),
    nextReward: Type.Union([
      Type.Object({
        id: UUIDSchema,
        name: Type.String(),
        pointsThreshold: Type.Integer(),
      }),
      Type.Null(),
    ]),
  }),
  Type.Null(),
]);

export const activeEditionResponseSchema = Type.Object({
  edition: editionResponseSchema,
  userPoints: Type.Object({ totalPoints: Type.Integer() }),
  rewards: Type.Array(rewardWithStatusSchema),
  pendingRewardDecision: pendingRewardDecisionSchema,
});

export const motivingoSettingsSchema = Type.Object({
  motivingoEnabled: Type.Boolean(),
});

export const forumCommentResponseSchema = Type.Object({
  id: UUIDSchema,
  userId: UUIDSchema,
  userFirstName: Type.String(),
  userLastName: Type.String(),
  userAvatarUrl: Type.Union([Type.String(), Type.Null()]),
  content: Type.String(),
  createdAt: Type.String(),
});

export const forumFeedItemSchema = Type.Object({
  id: UUIDSchema,
  userId: UUIDSchema,
  userFirstName: Type.String(),
  userLastName: Type.String(),
  userAvatarUrl: Type.Union([Type.String(), Type.Null()]),
  action: Type.Union([Type.Literal("course_completed"), Type.Literal("quiz_completed")]),
  points: Type.Integer(),
  sourceTitle: Type.String(),
  createdAt: Type.String(),
  commentsCount: Type.Integer(),
});

export const pointsHistoryItemSchema = Type.Object({
  id: UUIDSchema,
  action: Type.Union([Type.Literal("course_completed"), Type.Literal("quiz_completed")]),
  points: Type.Integer(),
  sourceTitle: Type.String(),
  createdAt: Type.String(),
});

export const myPointsResponseSchema = Type.Object({
  totalPoints: Type.Integer(),
  history: Type.Array(pointsHistoryItemSchema),
});

export type CreateEditionBody = Static<typeof createEditionSchema>;
export type UpdateEditionBody = Static<typeof updateEditionSchema>;
export type CreateRewardBody = Static<typeof createRewardSchema>;
export type UpdateRewardBody = Static<typeof updateRewardSchema>;
export type ForumCommentBody = Static<typeof forumCommentSchema>;

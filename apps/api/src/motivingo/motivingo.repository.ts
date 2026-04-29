import { Inject, Injectable } from "@nestjs/common";
import { and, asc, count, desc, eq, gt, gte, isNull, lte, ne, or, sql } from "drizzle-orm";

import { DatabasePg } from "src/common";
import {
  motivingoEditions,
  motivingoForumComments,
  motivingoPointTransactions,
  motivingoRewardClaims,
  motivingoRewards,
  motivingoUserPoints,
  users,
} from "src/storage/schema";

import type { UUIDType } from "src/common";
import type {
  CreateEditionBody,
  CreateRewardBody,
  ForumCommentBody,
  UpdateEditionBody,
  UpdateRewardBody,
} from "./schemas/motivingo.schema";

@Injectable()
export class MotivingoRepository {
  constructor(@Inject("DB") private readonly db: DatabasePg) {}

  // ─── Editions ──────────────────────────────────────────────────────────────

  async getEditions() {
    return this.db
      .select()
      .from(motivingoEditions)
      .orderBy(desc(motivingoEditions.startDate));
  }

  async getEditionById(editionId: UUIDType) {
    const [edition] = await this.db
      .select()
      .from(motivingoEditions)
      .where(eq(motivingoEditions.id, editionId));
    return edition ?? null;
  }

  async getActiveEdition() {
    const now = new Date().toISOString();
    const [edition] = await this.db
      .select()
      .from(motivingoEditions)
      .where(
        and(lte(motivingoEditions.startDate, now), gte(motivingoEditions.endDate, now)),
      )
      .limit(1);
    return edition ?? null;
  }

  async getOverlappingEdition(startDate: string, endDate: string, excludeId?: UUIDType) {
    const condition = and(
      or(
        and(lte(motivingoEditions.startDate, startDate), gte(motivingoEditions.endDate, startDate)),
        and(lte(motivingoEditions.startDate, endDate), gte(motivingoEditions.endDate, endDate)),
        and(gte(motivingoEditions.startDate, startDate), lte(motivingoEditions.endDate, endDate)),
      ),
      excludeId ? ne(motivingoEditions.id, excludeId) : undefined,
    );

    const [existing] = await this.db
      .select({ id: motivingoEditions.id })
      .from(motivingoEditions)
      .where(condition)
      .limit(1);
    return existing ?? null;
  }

  async createEdition(data: CreateEditionBody) {
    const [edition] = await this.db
      .insert(motivingoEditions)
      .values({
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
      })
      .returning();
    return edition;
  }

  async updateEdition(editionId: UUIDType, data: UpdateEditionBody) {
    const [edition] = await this.db
      .update(motivingoEditions)
      .set({
        ...(data.name !== undefined && { name: data.name }),
        ...(data.startDate !== undefined && { startDate: data.startDate }),
        ...(data.endDate !== undefined && { endDate: data.endDate }),
      })
      .where(eq(motivingoEditions.id, editionId))
      .returning();
    return edition ?? null;
  }

  async deleteEdition(editionId: UUIDType) {
    await this.db
      .delete(motivingoEditions)
      .where(eq(motivingoEditions.id, editionId));
  }

  // ─── Rewards ───────────────────────────────────────────────────────────────

  async getRewardsByEdition(editionId: UUIDType) {
    return this.db
      .select()
      .from(motivingoRewards)
      .where(eq(motivingoRewards.editionId, editionId))
      .orderBy(
        asc(motivingoRewards.displayOrder),
        asc(motivingoRewards.pointsThreshold),
      );
  }

  async getRewardById(rewardId: UUIDType) {
    const [reward] = await this.db
      .select()
      .from(motivingoRewards)
      .where(eq(motivingoRewards.id, rewardId));
    return reward ?? null;
  }

  async createReward(editionId: UUIDType, data: CreateRewardBody) {
    const [reward] = await this.db
      .insert(motivingoRewards)
      .values({
        editionId,
        name: data.name,
        pointsThreshold: data.pointsThreshold,
        displayOrder: data.displayOrder ?? 0,
        imageUrl: data.imageUrl ?? null,
      })
      .returning();
    return reward;
  }

  async updateReward(rewardId: UUIDType, data: UpdateRewardBody) {
    const [reward] = await this.db
      .update(motivingoRewards)
      .set({
        ...(data.name !== undefined && { name: data.name }),
        ...(data.pointsThreshold !== undefined && { pointsThreshold: data.pointsThreshold }),
        ...(data.displayOrder !== undefined && { displayOrder: data.displayOrder }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      })
      .where(eq(motivingoRewards.id, rewardId))
      .returning();
    return reward ?? null;
  }

  async deleteReward(rewardId: UUIDType) {
    await this.db.delete(motivingoRewards).where(eq(motivingoRewards.id, rewardId));
  }

  // ─── User Points ───────────────────────────────────────────────────────────

  async getUserPoints(userId: UUIDType, editionId: UUIDType) {
    const [record] = await this.db
      .select()
      .from(motivingoUserPoints)
      .where(
        and(
          eq(motivingoUserPoints.userId, userId),
          eq(motivingoUserPoints.editionId, editionId),
        ),
      );
    return record ?? null;
  }

  async upsertUserPoints(userId: UUIDType, editionId: UUIDType, additionalPoints: number) {
    const [record] = await this.db
      .insert(motivingoUserPoints)
      .values({ userId, editionId, totalPoints: additionalPoints })
      .onConflictDoUpdate({
        target: [motivingoUserPoints.userId, motivingoUserPoints.editionId],
        set: {
          totalPoints: sql`${motivingoUserPoints.totalPoints} + ${additionalPoints}`,
        },
      })
      .returning();
    return record;
  }

  // ─── Point Transactions ────────────────────────────────────────────────────

  async insertTransaction(data: {
    userId: UUIDType;
    editionId: UUIDType;
    action: "course_completed" | "quiz_completed";
    points: number;
    sourceId: UUIDType;
    sourceTitle: string;
  }) {
    const [tx] = await this.db
      .insert(motivingoPointTransactions)
      .values(data)
      .onConflictDoNothing()
      .returning();
    return tx ?? null;
  }

  async getUserTransactions(userId: UUIDType, editionId: UUIDType) {
    return this.db
      .select()
      .from(motivingoPointTransactions)
      .where(
        and(
          eq(motivingoPointTransactions.userId, userId),
          eq(motivingoPointTransactions.editionId, editionId),
        ),
      )
      .orderBy(desc(motivingoPointTransactions.createdAt));
  }

  async getEditionPointTransactions(editionId: UUIDType, limit: number, cursor?: string) {
    const conditions = [eq(motivingoPointTransactions.editionId, editionId)];
    if (cursor) {
      conditions.push(sql`${motivingoPointTransactions.createdAt} < ${cursor}`);
    }

    return this.db
      .select({
        id: motivingoPointTransactions.id,
        userId: motivingoPointTransactions.userId,
        userFirstName: users.firstName,
        userLastName: users.lastName,
        userAvatarUrl: users.avatarReference,
        action: motivingoPointTransactions.action,
        points: motivingoPointTransactions.points,
        sourceTitle: motivingoPointTransactions.sourceTitle,
        createdAt: motivingoPointTransactions.createdAt,
      })
      .from(motivingoPointTransactions)
      .leftJoin(users, eq(motivingoPointTransactions.userId, users.id))
      .where(and(...conditions))
      .orderBy(desc(motivingoPointTransactions.createdAt))
      .limit(limit + 1);
  }

  async getForumFeed(editionId: UUIDType, limit: number, cursor?: string) {
    const conditions = [eq(motivingoPointTransactions.editionId, editionId)];
    if (cursor) {
      conditions.push(sql`${motivingoPointTransactions.createdAt} < ${cursor}`);
    }

    const items = await this.db
      .select({
        id: motivingoPointTransactions.id,
        userId: motivingoPointTransactions.userId,
        userFirstName: users.firstName,
        userLastName: users.lastName,
        userAvatarUrl: users.avatarReference,
        action: motivingoPointTransactions.action,
        points: motivingoPointTransactions.points,
        sourceTitle: motivingoPointTransactions.sourceTitle,
        createdAt: motivingoPointTransactions.createdAt,
        commentsCount: count(motivingoForumComments.id),
      })
      .from(motivingoPointTransactions)
      .leftJoin(users, eq(motivingoPointTransactions.userId, users.id))
      .leftJoin(
        motivingoForumComments,
        eq(motivingoPointTransactions.id, motivingoForumComments.transactionId),
      )
      .where(and(...conditions))
      .groupBy(
        motivingoPointTransactions.id,
        users.firstName,
        users.lastName,
        users.avatarReference,
      )
      .orderBy(desc(motivingoPointTransactions.createdAt))
      .limit(limit + 1);

    return items;
  }

  // ─── Reward Claims ─────────────────────────────────────────────────────────

  async getClaimsByEditionAndUser(userId: UUIDType, editionId: UUIDType) {
    return this.db
      .select({
        id: motivingoRewardClaims.id,
        rewardId: motivingoRewardClaims.rewardId,
        status: motivingoRewardClaims.status,
      })
      .from(motivingoRewardClaims)
      .where(
        and(
          eq(motivingoRewardClaims.userId, userId),
          eq(motivingoRewardClaims.editionId, editionId),
        ),
      );
  }

  async getClaimForReward(userId: UUIDType, rewardId: UUIDType) {
    const [claim] = await this.db
      .select()
      .from(motivingoRewardClaims)
      .where(
        and(
          eq(motivingoRewardClaims.userId, userId),
          eq(motivingoRewardClaims.rewardId, rewardId),
        ),
      );
    return claim ?? null;
  }

  async getWinnerForReward(rewardId: UUIDType) {
    const [winner] = await this.db
      .select({
        userId: motivingoRewardClaims.userId,
        firstName: users.firstName,
        lastName: users.lastName,
        avatarUrl: users.avatarReference,
      })
      .from(motivingoRewardClaims)
      .leftJoin(users, eq(motivingoRewardClaims.userId, users.id))
      .where(
        and(
          eq(motivingoRewardClaims.rewardId, rewardId),
          eq(motivingoRewardClaims.status, "claimed"),
        ),
      );
    return winner ?? null;
  }

  async upsertClaim(
    userId: UUIDType,
    editionId: UUIDType,
    rewardId: UUIDType,
    status: "pending_decision" | "claimed" | "skipped",
  ) {
    const [claim] = await this.db
      .insert(motivingoRewardClaims)
      .values({ userId, editionId, rewardId, status })
      .onConflictDoUpdate({
        target: [motivingoRewardClaims.userId, motivingoRewardClaims.rewardId],
        set: { status },
      })
      .returning();
    return claim;
  }

  // ─── Forum Comments ────────────────────────────────────────────────────────

  async getCommentsForTransaction(transactionId: UUIDType) {
    return this.db
      .select({
        id: motivingoForumComments.id,
        userId: motivingoForumComments.userId,
        userFirstName: users.firstName,
        userLastName: users.lastName,
        userAvatarUrl: users.avatarReference,
        content: motivingoForumComments.content,
        createdAt: motivingoForumComments.createdAt,
      })
      .from(motivingoForumComments)
      .leftJoin(users, eq(motivingoForumComments.userId, users.id))
      .where(eq(motivingoForumComments.transactionId, transactionId))
      .orderBy(asc(motivingoForumComments.createdAt));
  }

  async createComment(userId: UUIDType, transactionId: UUIDType, data: ForumCommentBody) {
    const [comment] = await this.db
      .insert(motivingoForumComments)
      .values({ userId, transactionId, content: data.content })
      .returning();
    return comment;
  }

  async getTransactionById(transactionId: UUIDType) {
    const [tx] = await this.db
      .select()
      .from(motivingoPointTransactions)
      .where(eq(motivingoPointTransactions.id, transactionId));
    return tx ?? null;
  }

  async getClaimedRewardsCount(editionId: UUIDType) {
    const [result] = await this.db
      .select({ count: count() })
      .from(motivingoRewardClaims)
      .where(
        and(
          eq(motivingoRewardClaims.editionId, editionId),
          eq(motivingoRewardClaims.status, "claimed"),
        ),
      );
    return result?.count ?? 0;
  }
}

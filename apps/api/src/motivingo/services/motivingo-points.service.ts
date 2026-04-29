import { Injectable, Logger } from "@nestjs/common";

import { SettingsService } from "src/settings/settings.service";

import { MotivingoRepository } from "../motivingo.repository";
import { MotivingoRewardsService } from "./motivingo-rewards.service";

import type { UUIDType } from "src/common";
import type { PendingRewardDecision, PointsAwardedResult } from "../types/motivingo.types";

const QUIZ_SCORE_POINTS: Array<{ minScore: number; points: number }> = [
  { minScore: 90, points: 500 },
  { minScore: 70, points: 300 },
  { minScore: 50, points: 200 },
  { minScore: 30, points: 100 },
  { minScore: 0, points: 0 },
];

@Injectable()
export class MotivingoPointsService {
  private readonly logger = new Logger(MotivingoPointsService.name);

  constructor(
    private readonly repository: MotivingoRepository,
    private readonly settingsService: SettingsService,
    private readonly rewardsService: MotivingoRewardsService,
  ) {}

  async awardCourseCompletion(
    userId: UUIDType,
    courseId: UUIDType,
    courseTitle: string,
  ): Promise<PointsAwardedResult | null> {
    return this.award({
      userId,
      action: "course_completed",
      points: 300,
      sourceId: courseId,
      sourceTitle: courseTitle,
    });
  }

  async awardQuizCompletion(
    userId: UUIDType,
    lessonId: UUIDType,
    quizTitle: string,
    score: number,
  ): Promise<PointsAwardedResult | null> {
    const points = this.calculateQuizPoints(score);
    if (points === 0) return null;

    return this.award({
      userId,
      action: "quiz_completed",
      points,
      sourceId: lessonId,
      sourceTitle: quizTitle,
    });
  }

  private async award(data: {
    userId: UUIDType;
    action: "course_completed" | "quiz_completed";
    points: number;
    sourceId: UUIDType;
    sourceTitle: string;
  }): Promise<PointsAwardedResult | null> {
    const settings = await this.settingsService.getGlobalSettings();
    if (!settings.motivingoEnabled) {
      this.logger.log({
        message: "Skipping Motivingo points because Motivingo is disabled",
        data,
      });

      return null;
    }

    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) {
      this.logger.log({
        message: "Skipping Motivingo points because there is no active edition",
        data,
      });

      return null;
    }

    this.logger.log({
      message: "Creating Motivingo point transaction",
      data,
      activeEdition,
    });

    const tx = await this.repository.insertTransaction({
      userId: data.userId,
      editionId: activeEdition.id,
      action: data.action,
      points: data.points,
      sourceId: data.sourceId,
      sourceTitle: data.sourceTitle,
    });

    if (!tx) {
      this.logger.log({
        message: "Skipping Motivingo points because transaction already exists",
        data,
        activeEditionId: activeEdition.id,
      });

      return null;
    }

    const updatedPoints = await this.repository.upsertUserPoints(
      data.userId,
      activeEdition.id,
      data.points,
    );

    const totalPoints = updatedPoints.totalPoints;
    this.logger.log({
      message: "Motivingo user points updated",
      userId: data.userId,
      editionId: activeEdition.id,
      pointsAwarded: data.points,
      totalPoints,
      transactionId: tx.id,
    });

    const pendingRewardDecision = await this.checkAndCreatePendingDecision(
      data.userId,
      activeEdition.id,
      totalPoints,
    );

    return {
      pointsAwarded: data.points,
      totalPoints,
      pendingRewardDecision,
    };
  }

  private async checkAndCreatePendingDecision(
    userId: UUIDType,
    editionId: UUIDType,
    totalPoints: number,
  ): Promise<PendingRewardDecision | null> {
    const rewards = await this.repository.getRewardsByEdition(editionId);
    const userClaims = await this.repository.getClaimsByEditionAndUser(userId, editionId);
    const claimMap = new Map(userClaims.map((c) => [c.rewardId, c.status]));

    for (let i = 0; i < rewards.length; i++) {
      const reward = rewards[i];

      if (totalPoints < reward.pointsThreshold) continue;

      const existing = claimMap.get(reward.id);
      if (existing) continue;

      const globalWinner = await this.repository.getWinnerForReward(reward.id);
      if (globalWinner) continue;

      await this.repository.upsertClaim(userId, editionId, reward.id, "pending_decision");
      const resolvedReward = await this.rewardsService.resolveRewardImageUrl(reward);

      const betterReward = this.getBetterReward(rewards, i);
      const isBetterRewardAvailable =
        betterReward !== null &&
        !(await this.repository.getWinnerForReward(betterReward.id));
      return {
        rewardId: reward.id,
        rewardName: reward.name,
        imageUrl: resolvedReward.imageUrl ?? null,
        nextReward: betterReward && isBetterRewardAvailable
          ? {
              id: betterReward.id,
              name: betterReward.name,
              pointsThreshold: betterReward.pointsThreshold,
            }
          : null,
      };
    }

    return null;
  }

  private getBetterReward<T extends { id: UUIDType }>(rewards: T[], rewardIndex: number): T | null {
    if (rewardIndex <= 0) return null;
    return rewards[rewardIndex - 1] ?? null;
  }

  private calculateQuizPoints(score: number): number {
    for (const { minScore, points } of QUIZ_SCORE_POINTS) {
      if (score >= minScore) return points;
    }
    return 0;
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { SettingsService } from "src/settings/settings.service";

import { MotivingoRepository } from "../motivingo.repository";
import { MotivingoRewardsService } from "./motivingo-rewards.service";

import type { UUIDType } from "src/common";
import type {
  ActiveEditionResponse,
  PendingRewardDecision,
  RewardWithStatus,
} from "../types/motivingo.types";

@Injectable()
export class MotivingoUserService {
  constructor(
    private readonly repository: MotivingoRepository,
    private readonly settingsService: SettingsService,
    private readonly rewardsService: MotivingoRewardsService,
  ) {}

  async getStatus() {
    const settings = await this.settingsService.getGlobalSettings();
    const activeEdition = await this.repository.getActiveEdition();
    return {
      motivingoEnabled: settings.motivingoEnabled ?? false,
      hasActiveEdition: !!activeEdition,
    };
  }

  async getActiveEditionForUser(userId: UUIDType): Promise<ActiveEditionResponse> {
    const settings = await this.settingsService.getGlobalSettings();
    if (!settings.motivingoEnabled) {
      throw new NotFoundException("Motivingo is not enabled");
    }

    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) {
      throw new NotFoundException("No active edition");
    }

    const rewards = await this.repository.getRewardsByEdition(activeEdition.id);
    const userPointsRecord = await this.repository.getUserPoints(userId, activeEdition.id);
    const totalPoints = userPointsRecord?.totalPoints ?? 0;
    const userClaims = await this.repository.getClaimsByEditionAndUser(userId, activeEdition.id);

    const claimMap = new Map(userClaims.map((c) => [c.rewardId, c.status]));

    const rewardsWithStatus: RewardWithStatus[] = [];

    for (let i = 0; i < rewards.length; i++) {
      const reward = rewards[i];
      const winner = await this.repository.getWinnerForReward(reward.id);
      const currentUserClaimStatus = claimMap.get(reward.id) ?? null;
      const betterReward = this.getBetterReward(rewards, i);

      const isAlreadyClaimedByOther =
        winner !== null && winner.userId !== userId;

      const userSkipped = currentUserClaimStatus === "skipped";
      const userClaimed = currentUserClaimStatus === "claimed";
      const isBetterRewardAvailable =
        betterReward !== null &&
        !(await this.isRewardClaimedByAnyone(betterReward.id));
      const canRecoverSkippedReward = userSkipped && !isBetterRewardAvailable;

      const canClaim =
        totalPoints >= reward.pointsThreshold &&
        !isAlreadyClaimedByOther &&
        (!userSkipped || canRecoverSkippedReward) &&
        !userClaimed;

      const canSkip =
        canClaim &&
        isBetterRewardAvailable;

      const resolvedReward = await this.rewardsService.resolveRewardImageUrl(reward);

      rewardsWithStatus.push({
        ...resolvedReward,
        winner: winner
          ? {
              id: winner.userId,
              firstName: winner.firstName ?? "",
              lastName: winner.lastName ?? "",
              avatarUrl: winner.avatarUrl ?? null,
            }
          : null,
        currentUserClaimStatus,
        canClaim,
        canSkip,
        nextReward: betterReward && isBetterRewardAvailable
          ? {
              id: betterReward.id,
              name: betterReward.name,
              pointsThreshold: betterReward.pointsThreshold,
            }
          : null,
      });
    }

    const pendingRewardDecision = this.buildPendingDecision(rewardsWithStatus);

    return {
      edition: activeEdition,
      userPoints: { totalPoints },
      rewards: rewardsWithStatus,
      pendingRewardDecision,
    };
  }

  async getMyPoints(userId: UUIDType) {
    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) {
      return { totalPoints: 0, history: [] };
    }

    const userPointsRecord = await this.repository.getUserPoints(userId, activeEdition.id);
    const history = await this.repository.getUserTransactions(userId, activeEdition.id);

    return {
      totalPoints: userPointsRecord?.totalPoints ?? 0,
      history: history.map((tx) => ({
        id: tx.id,
        action: tx.action,
        points: tx.points,
        sourceTitle: tx.sourceTitle,
        createdAt: tx.createdAt,
      })),
    };
  }

  async getMyRewards(userId: UUIDType) {
    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) return [];
    return this.repository.getClaimsByEditionAndUser(userId, activeEdition.id);
  }

  async claimReward(userId: UUIDType, rewardId: UUIDType) {
    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) throw new BadRequestException("No active edition");

    const reward = await this.repository.getRewardById(rewardId);
    if (!reward || reward.editionId !== activeEdition.id) {
      throw new NotFoundException("Reward not found in active edition");
    }

    const existingClaim = await this.repository.getClaimForReward(userId, rewardId);
    if (existingClaim?.status === "claimed") {
      throw new BadRequestException("Reward already claimed");
    }
    if (existingClaim?.status === "skipped") {
      const rewards = await this.repository.getRewardsByEdition(activeEdition.id);
      const rewardIndex = rewards.findIndex((r) => r.id === rewardId);
      const betterReward = this.getBetterReward(rewards, rewardIndex);
      const isBetterRewardAvailable =
        betterReward !== null &&
        !(await this.isRewardClaimedByAnyone(betterReward.id));

      if (isBetterRewardAvailable) {
        throw new BadRequestException("You already skipped this reward");
      }
    }

    const globalWinner = await this.repository.getWinnerForReward(rewardId);
    if (globalWinner) {
      throw new BadRequestException("This reward has already been claimed by another user");
    }

    const userPointsRecord = await this.repository.getUserPoints(userId, activeEdition.id);
    const totalPoints = userPointsRecord?.totalPoints ?? 0;
    if (totalPoints < reward.pointsThreshold) {
      throw new BadRequestException("Not enough points to claim this reward");
    }

    return this.repository.upsertClaim(userId, activeEdition.id, rewardId, "claimed");
  }

  async skipReward(userId: UUIDType, rewardId: UUIDType) {
    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) throw new BadRequestException("No active edition");

    const reward = await this.repository.getRewardById(rewardId);
    if (!reward || reward.editionId !== activeEdition.id) {
      throw new NotFoundException("Reward not found in active edition");
    }

    const existingClaim = await this.repository.getClaimForReward(userId, rewardId);
    if (existingClaim?.status === "claimed") {
      throw new BadRequestException("Reward already claimed");
    }
    if (existingClaim?.status === "skipped") {
      throw new BadRequestException("Already skipped");
    }

    const rewards = await this.repository.getRewardsByEdition(activeEdition.id);
    const rewardIndex = rewards.findIndex((r) => r.id === rewardId);
    const betterReward = this.getBetterReward(rewards, rewardIndex);
    const hasBetterReward =
      betterReward !== null &&
      !(await this.isRewardClaimedByAnyone(betterReward.id));

    if (!hasBetterReward) {
      throw new BadRequestException("Cannot skip the highest reward");
    }

    return this.repository.upsertClaim(userId, activeEdition.id, rewardId, "skipped");
  }

  private buildPendingDecision(rewards: RewardWithStatus[]): PendingRewardDecision | null {
    const pending = rewards.find(
      (r) => r.currentUserClaimStatus === "pending_decision",
    );
    if (!pending) return null;

    return {
      rewardId: pending.id,
      rewardName: pending.name,
      imageUrl: pending.imageUrl,
      nextReward: pending.nextReward,
    };
  }

  private getBetterReward<T extends { id: UUIDType }>(rewards: T[], rewardIndex: number): T | null {
    if (rewardIndex <= 0) return null;
    return rewards[rewardIndex - 1] ?? null;
  }

  private async isRewardClaimedByAnyone(rewardId: UUIDType): Promise<boolean> {
    const winner = await this.repository.getWinnerForReward(rewardId);
    return winner !== null;
  }
}

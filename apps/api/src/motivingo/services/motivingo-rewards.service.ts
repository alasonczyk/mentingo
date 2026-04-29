import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { FileService } from "src/file/file.service";
import { FileGuard } from "src/file/guards/file.guard";

import { MotivingoRepository } from "../motivingo.repository";

import type { UUIDType } from "src/common";
import type { CurrentUserType } from "src/common/types/current-user.type";
import type { CreateRewardBody, UpdateRewardBody } from "../schemas/motivingo.schema";
import type { MotivingoReward } from "../types/motivingo.types";

const REWARD_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/svg+xml"] as const;
const REWARD_IMAGE_MAX_SIZE = 20 * 1024 * 1024;
const POINTS_HISTORY_PAGE_SIZE = 20;

@Injectable()
export class MotivingoRewardsService {
  constructor(
    private readonly repository: MotivingoRepository,
    private readonly fileService: FileService,
  ) {}

  async getRewards(editionId: UUIDType) {
    await this.ensureEditionExists(editionId);
    const rewards = await this.repository.getRewardsByEdition(editionId);
    return this.resolveRewardImageUrls(rewards);
  }

  async getPointsHistory(editionId: UUIDType, cursor?: string) {
    await this.ensureEditionExists(editionId);
    const items = await this.repository.getEditionPointTransactions(
      editionId,
      POINTS_HISTORY_PAGE_SIZE,
      cursor,
    );

    const hasMore = items.length > POINTS_HISTORY_PAGE_SIZE;
    const page = hasMore ? items.slice(0, POINTS_HISTORY_PAGE_SIZE) : items;
    const nextCursor = hasMore ? page[page.length - 1]?.createdAt ?? null : null;

    return {
      items: page.map((item) => ({
        id: item.id,
        userId: item.userId,
        userFirstName: item.userFirstName ?? "",
        userLastName: item.userLastName ?? "",
        userAvatarUrl: item.userAvatarUrl ?? null,
        action: item.action,
        points: item.points,
        sourceTitle: item.sourceTitle,
        createdAt: item.createdAt,
      })),
      nextCursor,
    };
  }

  async createReward(editionId: UUIDType, data: CreateRewardBody) {
    await this.ensureEditionExists(editionId);
    const reward = await this.repository.createReward(editionId, data);
    return this.resolveRewardImageUrl(reward);
  }

  async updateReward(editionId: UUIDType, rewardId: UUIDType, data: UpdateRewardBody) {
    await this.ensureEditionExists(editionId);
    const reward = await this.repository.getRewardById(rewardId);
    if (!reward || reward.editionId !== editionId) {
      throw new NotFoundException("Reward not found");
    }

    if (data.pointsThreshold !== undefined) {
      const winner = await this.repository.getWinnerForReward(rewardId);
      if (winner) {
        throw new BadRequestException(
          "Cannot modify a reward that has already been claimed",
        );
      }
    }

    const updated = await this.repository.updateReward(rewardId, data);
    if (!updated) throw new NotFoundException("Reward not found");
    return this.resolveRewardImageUrl(updated);
  }

  async deleteReward(editionId: UUIDType, rewardId: UUIDType) {
    await this.ensureEditionExists(editionId);
    const reward = await this.repository.getRewardById(rewardId);
    if (!reward || reward.editionId !== editionId) {
      throw new NotFoundException("Reward not found");
    }

    const winner = await this.repository.getWinnerForReward(rewardId);
    if (winner) {
      throw new BadRequestException(
        "Cannot delete a reward that has already been claimed",
      );
    }

    await this.repository.deleteReward(rewardId);
  }

  async uploadRewardImage(
    editionId: UUIDType,
    rewardId: UUIDType,
    file: Express.Multer.File,
    currentUser: CurrentUserType,
  ) {
    await this.ensureEditionExists(editionId);
    const reward = await this.repository.getRewardById(rewardId);
    if (!reward || reward.editionId !== editionId) {
      throw new NotFoundException("Reward not found");
    }

    if (!file) {
      throw new BadRequestException("Reward image file is required");
    }

    await FileGuard.validateFile(file, {
      allowedTypes: REWARD_IMAGE_MIME_TYPES,
      maxSize: REWARD_IMAGE_MAX_SIZE,
    });

    const { fileKey } = await this.fileService.uploadFile(
      file,
      "motivingo/rewards",
      currentUser.tenantId,
    );

    const updated = await this.repository.updateReward(rewardId, { imageUrl: fileKey });
    if (!updated) throw new NotFoundException("Reward not found");
    return this.resolveRewardImageUrl(updated);
  }

  async resolveRewardImageUrls<T extends MotivingoReward>(rewards: T[]): Promise<T[]> {
    return Promise.all(rewards.map((reward) => this.resolveRewardImageUrl(reward)));
  }

  async resolveRewardImageUrl<T extends MotivingoReward>(reward: T): Promise<T> {
    if (!reward.imageUrl || this.isResolvedImageUrl(reward.imageUrl)) {
      return reward;
    }

    return {
      ...reward,
      imageUrl: await this.fileService.getFileUrl(reward.imageUrl),
    };
  }

  private async ensureEditionExists(editionId: UUIDType) {
    const edition = await this.repository.getEditionById(editionId);
    if (!edition) throw new NotFoundException("Edition not found");
  }

  private isResolvedImageUrl(imageUrl: string) {
    return imageUrl.startsWith("http://") || imageUrl.startsWith("https://") || imageUrl.startsWith("/");
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiConsumes } from "@nestjs/swagger";
import { PERMISSIONS } from "@repo/shared";
import { Validate } from "nestjs-typebox";

import { baseResponse, BaseResponse, UUIDType } from "src/common";
import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { PermissionsGuard } from "src/common/guards/permissions.guard";
import { SettingsService } from "src/settings/settings.service";

import {
  createEditionSchema,
  motivingoSettingsSchema,
} from "../schemas/motivingo.schema";
import { MotivingoEditionsService } from "../services/motivingo-editions.service";
import { MotivingoRewardsService } from "../services/motivingo-rewards.service";

import type { CurrentUserType } from "src/common/types/current-user.type";
import type {
  CreateEditionBody,
  CreateRewardBody,
  UpdateEditionBody,
  UpdateRewardBody,
} from "../schemas/motivingo.schema";

@UseGuards(PermissionsGuard)
@Controller("motivingo")
export class MotivingoAdminController {
  constructor(
    private readonly editionsService: MotivingoEditionsService,
    private readonly rewardsService: MotivingoRewardsService,
    private readonly settingsService: SettingsService,
  ) {}

  // ─── Settings ────────────────────────────────────────────────────────────

  @Get("settings")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  @Validate({ response: baseResponse(motivingoSettingsSchema) })
  async getSettings() {
    const globalSettings = await this.settingsService.getGlobalSettings();
    return new BaseResponse({ motivingoEnabled: globalSettings.motivingoEnabled ?? false });
  }

  @Patch("settings")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  @Validate({ response: baseResponse(motivingoSettingsSchema) })
  async toggleMotivingo() {
    const globalSettings = await this.settingsService.getGlobalSettings();
    const current = globalSettings.motivingoEnabled ?? false;
    await this.settingsService.updateGlobalMotivingo(!current);
    return new BaseResponse({ motivingoEnabled: !current });
  }

  // ─── Editions ─────────────────────────────────────────────────────────────

  @Get("editions")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async getEditions() {
    const editions = await this.editionsService.getEditions();
    return new BaseResponse(editions);
  }

  @Post("editions")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  @Validate({ request: [{ type: "body", schema: createEditionSchema }] })
  async createEdition(@Body() body: CreateEditionBody) {
    const edition = await this.editionsService.createEdition(body);
    return new BaseResponse(edition);
  }

  @Get("editions/:editionId")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async getEdition(@Param("editionId") editionId: UUIDType) {
    const edition = await this.editionsService.getEditionById(editionId);
    return new BaseResponse(edition);
  }

  @Patch("editions/:editionId")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async updateEdition(
    @Param("editionId") editionId: UUIDType,
    @Body() body: UpdateEditionBody,
  ) {
    const edition = await this.editionsService.updateEdition(editionId, body);
    return new BaseResponse(edition);
  }

  @Delete("editions/:editionId")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async deleteEdition(@Param("editionId") editionId: UUIDType) {
    await this.editionsService.deleteEdition(editionId);
    return new BaseResponse(null);
  }

  // ─── Rewards ──────────────────────────────────────────────────────────────

  @Get("editions/:editionId/rewards")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async getRewards(@Param("editionId") editionId: UUIDType) {
    const rewards = await this.rewardsService.getRewards(editionId);
    return new BaseResponse(rewards);
  }

  @Get("editions/:editionId/points-history")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async getPointsHistory(
    @Param("editionId") editionId: UUIDType,
    @Query("cursor") cursor?: string,
  ) {
    const data = await this.rewardsService.getPointsHistory(editionId, cursor);
    return new BaseResponse(data);
  }

  @Post("editions/:editionId/rewards")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async createReward(
    @Param("editionId") editionId: UUIDType,
    @Body() body: CreateRewardBody,
  ) {
    const reward = await this.rewardsService.createReward(editionId, body);
    return new BaseResponse(reward);
  }

  @Patch("editions/:editionId/rewards/:rewardId")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async updateReward(
    @Param("editionId") editionId: UUIDType,
    @Param("rewardId") rewardId: UUIDType,
    @Body() body: UpdateRewardBody,
  ) {
    const reward = await this.rewardsService.updateReward(editionId, rewardId, body);
    return new BaseResponse(reward);
  }

  @Delete("editions/:editionId/rewards/:rewardId")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  async deleteReward(
    @Param("editionId") editionId: UUIDType,
    @Param("rewardId") rewardId: UUIDType,
  ) {
    await this.rewardsService.deleteReward(editionId, rewardId);
    return new BaseResponse(null);
  }

  @Post("editions/:editionId/rewards/:rewardId/image")
  @RequirePermission(PERMISSIONS.MOTIVINGO_MANAGE)
  @UseInterceptors(FileInterceptor("file"))
  @ApiConsumes("multipart/form-data")
  async uploadRewardImage(
    @Param("editionId") editionId: UUIDType,
    @Param("rewardId") rewardId: UUIDType,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() currentUser: CurrentUserType,
  ) {
    const reward = await this.rewardsService.uploadRewardImage(
      editionId,
      rewardId,
      file,
      currentUser,
    );
    return new BaseResponse(reward);
  }
}

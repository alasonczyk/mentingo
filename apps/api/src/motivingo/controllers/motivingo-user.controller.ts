import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { PERMISSIONS } from "@repo/shared";

import { BaseResponse, UUIDType } from "src/common";
import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { PermissionsGuard } from "src/common/guards/permissions.guard";

import { MotivingoUserService } from "../services/motivingo-user.service";

import type { CurrentUserType } from "src/common/types/current-user.type";

@UseGuards(PermissionsGuard)
@Controller("motivingo")
export class MotivingoUserController {
  constructor(private readonly userService: MotivingoUserService) {}

  @Get("status")
  async getStatus() {
    const status = await this.userService.getStatus();
    return new BaseResponse(status);
  }

  @Get("active-edition")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  async getActiveEdition(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.userService.getActiveEditionForUser(currentUser.userId);
    return new BaseResponse(data);
  }

  @Get("me/points")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  async getMyPoints(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.userService.getMyPoints(currentUser.userId);
    return new BaseResponse(data);
  }

  @Get("me/rewards")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  async getMyRewards(@CurrentUser() currentUser: CurrentUserType) {
    const data = await this.userService.getMyRewards(currentUser.userId);
    return new BaseResponse(data);
  }

  @Post("me/rewards/:rewardId/claim")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  async claimReward(
    @Param("rewardId") rewardId: UUIDType,
    @CurrentUser() currentUser: CurrentUserType,
  ) {
    const claim = await this.userService.claimReward(currentUser.userId, rewardId);
    return new BaseResponse(claim);
  }

  @Post("me/rewards/:rewardId/skip")
  @RequirePermission(PERMISSIONS.MOTIVINGO_READ)
  async skipReward(
    @Param("rewardId") rewardId: UUIDType,
    @CurrentUser() currentUser: CurrentUserType,
  ) {
    const claim = await this.userService.skipReward(currentUser.userId, rewardId);
    return new BaseResponse(claim);
  }
}

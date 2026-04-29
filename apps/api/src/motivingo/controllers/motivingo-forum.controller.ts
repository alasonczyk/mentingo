import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { PERMISSIONS } from "@repo/shared";
import { Validate } from "nestjs-typebox";

import { BaseResponse, UUIDType } from "src/common";
import { RequirePermission } from "src/common/decorators/require-permission.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";
import { PermissionsGuard } from "src/common/guards/permissions.guard";

import { forumCommentSchema } from "../schemas/motivingo.schema";
import { MotivingoForumService } from "../services/motivingo-forum.service";

import type { ForumCommentBody } from "../schemas/motivingo.schema";
import type { CurrentUserType } from "src/common/types/current-user.type";

@UseGuards(PermissionsGuard)
@Controller("motivingo/forum")
export class MotivingoForumController {
  constructor(private readonly forumService: MotivingoForumService) {}

  @Get()
  @RequirePermission(PERMISSIONS.MOTIVINGO_FORUM_READ)
  async getFeed(@Query("cursor") cursor?: string) {
    const data = await this.forumService.getFeed(cursor);
    return new BaseResponse(data);
  }

  @Get(":transactionId/comments")
  @RequirePermission(PERMISSIONS.MOTIVINGO_FORUM_READ)
  async getComments(@Param("transactionId") transactionId: UUIDType) {
    const comments = await this.forumService.getComments(transactionId);
    return new BaseResponse(comments);
  }

  @Post(":transactionId/comments")
  @RequirePermission(PERMISSIONS.MOTIVINGO_FORUM_COMMENT)
  async addComment(
    @Param("transactionId") transactionId: UUIDType,
    @Body() body: ForumCommentBody,
    @CurrentUser() currentUser: CurrentUserType,
  ) {
    const comment = await this.forumService.addComment(currentUser.userId, transactionId, body);
    return new BaseResponse(comment);
  }
}

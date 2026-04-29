import { Injectable, NotFoundException } from "@nestjs/common";

import { MotivingoRepository } from "../motivingo.repository";

import type { UUIDType } from "src/common";
import type { ForumCommentBody } from "../schemas/motivingo.schema";

const FORUM_PAGE_SIZE = 20;

@Injectable()
export class MotivingoForumService {
  constructor(private readonly repository: MotivingoRepository) {}

  async getFeed(cursor?: string) {
    const activeEdition = await this.repository.getActiveEdition();
    if (!activeEdition) {
      return { items: [], nextCursor: null };
    }

    const items = await this.repository.getForumFeed(activeEdition.id, FORUM_PAGE_SIZE, cursor);

    const hasMore = items.length > FORUM_PAGE_SIZE;
    const page = hasMore ? items.slice(0, FORUM_PAGE_SIZE) : items;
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
        commentsCount: item.commentsCount,
      })),
      nextCursor,
    };
  }

  async getComments(transactionId: UUIDType) {
    const tx = await this.repository.getTransactionById(transactionId);
    if (!tx) throw new NotFoundException("Transaction not found");

    return this.repository.getCommentsForTransaction(transactionId);
  }

  async addComment(userId: UUIDType, transactionId: UUIDType, data: ForumCommentBody) {
    const tx = await this.repository.getTransactionById(transactionId);
    if (!tx) throw new NotFoundException("Transaction not found");

    return this.repository.createComment(userId, transactionId, data);
  }
}

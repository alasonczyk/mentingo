import { Inject, Injectable, Logger } from "@nestjs/common";
import { EventsHandler } from "@nestjs/cqrs";
import { eq, sql } from "drizzle-orm";

import { DatabasePg } from "src/common";
import { QuizCompletedEvent, UserCourseFinishedEvent } from "src/events";
import { courses, lessons } from "src/storage/schema";

import { MotivingoPointsService } from "../services/motivingo-points.service";

import type { IEventHandler } from "@nestjs/cqrs";

type MotivingoEvent = QuizCompletedEvent | UserCourseFinishedEvent;

@Injectable()
@EventsHandler(QuizCompletedEvent, UserCourseFinishedEvent)
export class MotivingoPointsHandler implements IEventHandler<MotivingoEvent> {
  private readonly logger = new Logger(MotivingoPointsHandler.name);

  constructor(
    private readonly pointsService: MotivingoPointsService,
    @Inject("DB") private readonly db: DatabasePg,
  ) {}

  async handle(event: MotivingoEvent) {
    this.logger.log({
      message: "Handling Motivingo points event",
      eventType: event.constructor.name,
      event,
    });

    try {
      if (event instanceof UserCourseFinishedEvent) {
        await this.handleCourseFinished(event);
      } else if (event instanceof QuizCompletedEvent) {
        await this.handleQuizCompleted(event);
      }
    } catch (error) {
      this.logger.error("Error handling Motivingo points event", error);
    }
  }

  private async handleCourseFinished(event: UserCourseFinishedEvent) {
    const { userId, courseId } = event.courseFinishedData;
    const courseTitle = await this.getCourseTitle(courseId);
    this.logger.log({
      message: "Awarding Motivingo course completion points",
      userId,
      courseId,
      courseTitle,
    });

    const result = await this.pointsService.awardCourseCompletion(userId, courseId, courseTitle);
    this.logger.log({
      message: "Motivingo course completion points result",
      userId,
      courseId,
      result,
    });
  }

  private async handleQuizCompleted(event: QuizCompletedEvent) {
    const lessonTitle = await this.getLessonTitle(event.lessonId);
    this.logger.log({
      message: "Awarding Motivingo quiz completion points",
      userId: event.userId,
      lessonId: event.lessonId,
      lessonTitle,
      score: event.score,
    });

    const result = await this.pointsService.awardQuizCompletion(
      event.userId,
      event.lessonId,
      lessonTitle,
      event.score,
    );
    this.logger.log({
      message: "Motivingo quiz completion points result",
      userId: event.userId,
      lessonId: event.lessonId,
      result,
    });
  }

  private async getCourseTitle(courseId: string): Promise<string> {
    const [course] = await this.db
      .select({ title: sql<string>`${courses.title}->>'en'` })
      .from(courses)
      .where(eq(courses.id, courseId));
    return course?.title ?? courseId;
  }

  private async getLessonTitle(lessonId: string): Promise<string> {
    const [lesson] = await this.db
      .select({ title: sql<string>`${lessons.title}->>'en'` })
      .from(lessons)
      .where(eq(lessons.id, lessonId));
    return lesson?.title ?? lessonId;
  }
}

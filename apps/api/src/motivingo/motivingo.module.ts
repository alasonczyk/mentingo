import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";

import { FileModule } from "src/file/files.module";
import { SettingsModule } from "src/settings/settings.module";

import { MotivingoAdminController } from "./controllers/motivingo-admin.controller";
import { MotivingoForumController } from "./controllers/motivingo-forum.controller";
import { MotivingoUserController } from "./controllers/motivingo-user.controller";
import { MotivingoPointsHandler } from "./handlers/motivingo-points.handler";
import { MotivingoRepository } from "./motivingo.repository";
import { MotivingoEditionsService } from "./services/motivingo-editions.service";
import { MotivingoRewardsService } from "./services/motivingo-rewards.service";
import { MotivingoForumService } from "./services/motivingo-forum.service";
import { MotivingoPointsService } from "./services/motivingo-points.service";
import { MotivingoUserService } from "./services/motivingo-user.service";

@Module({
  imports: [CqrsModule, FileModule, SettingsModule],
  controllers: [
    MotivingoAdminController,
    MotivingoUserController,
    MotivingoForumController,
  ],
  providers: [
    MotivingoRepository,
    MotivingoEditionsService,
    MotivingoRewardsService,
    MotivingoUserService,
    MotivingoForumService,
    MotivingoPointsService,
    MotivingoPointsHandler,
  ],
  exports: [MotivingoPointsService],
})
export class MotivingoModule {}

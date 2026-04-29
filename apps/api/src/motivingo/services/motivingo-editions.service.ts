import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";

import { MotivingoRepository } from "../motivingo.repository";

import type { UUIDType } from "src/common";
import type { CreateEditionBody, UpdateEditionBody } from "../schemas/motivingo.schema";

@Injectable()
export class MotivingoEditionsService {
  private readonly logger = new Logger(MotivingoEditionsService.name);

  constructor(private readonly repository: MotivingoRepository) {}

  async getEditions() {
    return this.repository.getEditions();
  }

  async getEditionById(editionId: UUIDType) {
    const edition = await this.repository.getEditionById(editionId);
    if (!edition) throw new NotFoundException("Edition not found");
    return edition;
  }

  async createEdition(data: CreateEditionBody) {
    this.logger.log({
      message: "Creating Motivingo edition",
      data,
      startTimestamp: new Date(data.startDate).getTime(),
      endTimestamp: new Date(data.endDate).getTime(),
    });

    this.validateDates(data.startDate, data.endDate);

    const overlap = await this.repository.getOverlappingEdition(data.startDate, data.endDate);
    if (overlap) {
      this.logger.warn({
        message: "Motivingo edition date overlap",
        data,
        overlap,
      });

      throw new BadRequestException(
        "Edition dates overlap with an existing edition",
      );
    }

    return this.repository.createEdition(data);
  }

  async updateEdition(editionId: UUIDType, data: UpdateEditionBody) {
    const existing = await this.repository.getEditionById(editionId);
    if (!existing) throw new NotFoundException("Edition not found");

    const startDate = data.startDate ?? existing.startDate;
    const endDate = data.endDate ?? existing.endDate;

    this.validateDates(startDate, endDate);

    const overlap = await this.repository.getOverlappingEdition(startDate, endDate, editionId);
    if (overlap) {
      throw new BadRequestException(
        "Edition dates overlap with an existing edition",
      );
    }

    const updated = await this.repository.updateEdition(editionId, data);
    if (!updated) throw new NotFoundException("Edition not found");
    return updated;
  }

  async deleteEdition(editionId: UUIDType) {
    const existing = await this.repository.getEditionById(editionId);
    if (!existing) throw new NotFoundException("Edition not found");

    await this.repository.deleteEdition(editionId);
  }

  private validateDates(startDate: string, endDate: string) {
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    this.logger.log({
      message: "Validating Motivingo edition dates",
      startDate,
      endDate,
      startTimestamp: parsedStartDate.getTime(),
      endTimestamp: parsedEndDate.getTime(),
    });

    if (Number.isNaN(parsedStartDate.getTime()) || Number.isNaN(parsedEndDate.getTime())) {
      this.logger.warn({
        message: "Invalid Motivingo edition date value",
        startDate,
        endDate,
      });

      throw new BadRequestException("Invalid edition date");
    }

    if (parsedEndDate <= parsedStartDate) {
      this.logger.warn({
        message: "Invalid Motivingo edition date range",
        startDate,
        endDate,
      });

      throw new BadRequestException("endDate must be after startDate");
    }
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { FineRepository } from '../repositories/fine.repository';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';
import { FinePaymentProcessingDomainEvent } from '../domain/events/fine-payment-processing.event';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { CannotFindFineByIdException } from '../exceptions/common.exceptions';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';
import { CannotUpdateFineException } from '../exceptions/admin-fine.service.exceptions';
import { OnEvent } from '@nestjs/event-emitter';
import { FinePaymentEvent } from '../domain/enums/fine-payment-event.enum';
import { LOGGER_SERVICE } from 'src/common/shared/constants';
import { ILoggerService } from 'src/common/logger/logger.types';

@Injectable()
export class FinePaymentEventProcessorService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IAdminFineRepository &
      ICommonFineRepository,
    @Inject(LOGGER_SERVICE)
    private readonly loggerService: ILoggerService,
  ) {}

  @OnEvent(FinePaymentEvent.FINE_PAYMENT_PROCESSING)
  async onFinePaymentProcessing(
    event: FinePaymentProcessingDomainEvent,
  ): Promise<void> {
    this.loggerService.log({
      message: `PROCESSING FINE: ${event.payload.fineId}`,
    });

    const fineId = new FineId(event.payload.fineId);

    const fine = await this.fineRepository.getFineById(fineId);

    if (!fine) throw new CannotFindFineByIdException();

    fine.updateStatus(new FineStatus(FineStatusEnum.PROCESSING_PAYMENT));

    const updatedFine = await this.fineRepository.updateFine(fine);

    if (!updatedFine) throw new CannotUpdateFineException();
  }

  @OnEvent(FinePaymentEvent.FINE_PAYMENT_SUCCESS)
  async onFinePaymentSuccess(
    event: FinePaymentProcessingDomainEvent,
  ): Promise<void> {
    this.loggerService.log({
      message: `SUCCESSFUL PAYMENT FOR FINE: ${event.payload.fineId}`,
    });

    const fineId = new FineId(event.payload.fineId);

    const fine = await this.fineRepository.getFineById(fineId);

    if (!fine) throw new CannotFindFineByIdException();

    fine.updateStatus(new FineStatus(FineStatusEnum.PAID));

    const updatedFine = await this.fineRepository.updateFine(fine);

    if (!updatedFine) throw new CannotUpdateFineException();
  }

  @OnEvent(FinePaymentEvent.FINE_PAYMENT_FAILED)
  async onFinePaymentFailed(
    event: FinePaymentProcessingDomainEvent,
  ): Promise<void> {
    this.loggerService.error({
      message: `Payment of ${event.payload.fineId} has failed!`,
    });
  }
}

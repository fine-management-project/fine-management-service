import {
  PaymentManagementServiceEvents,
  ProducerService,
} from 'src/integrations/events/types';
import { BaseConsumerEventDto } from '../../base.consumer-event.dto';
import { IncorrectEventPayloadException } from '../exceptions/common.exception';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BaseEventHandlerService } from '../../base.event-handler.service';
import { LOGGER_SERVICE } from 'src/common/shared/constants';
import { ILoggerService } from 'src/common/logger/logger.types';
import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import {
  FinePaymentProcessingDomainEvent,
  IFinePaymentProcessingEventPayload,
} from 'src/modules/fine/domain/events/fine-payment-processing.event';

export class FinePaymentProcessingEventDto extends BaseConsumerEventDto<
  IFinePaymentProcessingEventPayload,
  ProducerService.paymentManagementService
> {
  constructor(payload: string) {
    super(
      PaymentManagementServiceEvents.FinePaymentProcessing,
      ProducerService.paymentManagementService,
    );

    this._payload = this.parsePayload(payload);
  }

  protected parsePayload(payload: string): IFinePaymentProcessingEventPayload {
    const { fineId } = JSON.parse(
      payload,
    ) as Partial<IFinePaymentProcessingEventPayload>;

    if (!fineId) {
      throw new IncorrectEventPayloadException();
    }

    return {
      fineId,
    };
  }

  public mapToDomainEvent(): BaseDomainEvent<IFinePaymentProcessingEventPayload> {
    return new FinePaymentProcessingDomainEvent(this._payload);
  }
}

@Injectable()
export class FinePaymentProcessingEventHandler extends BaseEventHandlerService {
  constructor(
    configService: ConfigService,
    @Inject(LOGGER_SERVICE) protected readonly loggerService: ILoggerService,
  ) {
    super(
      configService,
      ProducerService.paymentManagementService,
      PaymentManagementServiceEvents.FinePaymentProcessing,
    );

    setTimeout(() => {
      this.loggerService.setContext(this.constructor.name);
    }, 0);
  }

  async processEvent(eventData?: string) {
    if (!eventData) throw new IncorrectEventPayloadException();

    const event = new FinePaymentProcessingEventDto(eventData);

    await this.domainEventEmitterService.emitEvents([event.mapToDomainEvent()]);
  }
}

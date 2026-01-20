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

import {
  FinePaymentSuccessDomainEvent,
  IFinePaymentSuccessEventPayload,
} from 'src/modules/fine/domain/events/fine-payment-success.event';
import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';

export class FinePaymentSuccessEventDto extends BaseConsumerEventDto<
  IFinePaymentSuccessEventPayload,
  ProducerService.paymentManagementService
> {
  constructor(payload: string) {
    super(
      PaymentManagementServiceEvents.FinePaidSuccess,
      ProducerService.paymentManagementService,
    );

    this._payload = this.parsePayload(payload);
  }

  protected parsePayload(payload: string): IFinePaymentSuccessEventPayload {
    const { fineId } = JSON.parse(
      payload,
    ) as Partial<IFinePaymentSuccessEventPayload>;

    if (!fineId) {
      throw new IncorrectEventPayloadException();
    }

    return {
      fineId,
    };
  }

  public mapToDomainEvent(): BaseDomainEvent<IFinePaymentSuccessEventPayload> {
    return new FinePaymentSuccessDomainEvent(this._payload);
  }
}

@Injectable()
export class FinePaymentSuccessEventHandler extends BaseEventHandlerService {
  constructor(
    configService: ConfigService,
    @Inject(LOGGER_SERVICE) protected readonly loggerService: ILoggerService,
  ) {
    super(
      configService,
      ProducerService.paymentManagementService,
      PaymentManagementServiceEvents.FinePaidSuccess,
    );

    setTimeout(() => {
      this.loggerService.setContext(this.constructor.name);
    }, 0);
  }

  async processEvent(eventData?: string) {
    if (!eventData) throw new IncorrectEventPayloadException();

    const event = new FinePaymentSuccessEventDto(eventData);

    await this.domainEventEmitterService.emitEvents([event.mapToDomainEvent()]);
  }
}

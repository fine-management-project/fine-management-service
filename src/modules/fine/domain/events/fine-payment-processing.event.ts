import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FinePaymentEvent } from '../enums/fine-payment-event.enum';

export interface IFinePaymentProcessingEventPayload {
  fineId: string;
}

export class FinePaymentProcessingDomainEvent extends BaseDomainEvent<IFinePaymentProcessingEventPayload> {
  constructor(payload: IFinePaymentProcessingEventPayload) {
    super(FinePaymentEvent.FINE_PAYMENT_PROCESSING, payload);
  }
}

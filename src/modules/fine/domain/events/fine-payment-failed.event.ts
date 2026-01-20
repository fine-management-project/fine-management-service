import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FinePaymentEvent } from '../enums/fine-payment-event.enum';

export interface IFinePaymentFailedEventPayload {
  fineId: string;
}

export class FinePaymentFailedDomainEvent extends BaseDomainEvent<IFinePaymentFailedEventPayload> {
  constructor(payload: IFinePaymentFailedEventPayload) {
    super(FinePaymentEvent.FINE_PAYMENT_FAILED, payload);
  }
}

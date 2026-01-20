import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FinePaymentEvent } from '../enums/fine-payment-event.enum';

export interface IFinePaymentSuccessEventPayload {
  fineId: string;
}

export class FinePaymentSuccessDomainEvent extends BaseDomainEvent<IFinePaymentSuccessEventPayload> {
  constructor(payload: IFinePaymentSuccessEventPayload) {
    super(FinePaymentEvent.FINE_PAYMENT_SUCCESS, payload);
  }
}

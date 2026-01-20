import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { BaseEventDto } from '../base.event.dto';
import { ProducerService } from '../types';

export abstract class BaseConsumerEventDto<
  Payload,
  Service extends ProducerService,
> extends BaseEventDto<Payload, Service> {
  protected abstract parsePayload(payload: string): Payload;
  protected abstract mapToDomainEvent(): BaseDomainEvent<Payload>;
}

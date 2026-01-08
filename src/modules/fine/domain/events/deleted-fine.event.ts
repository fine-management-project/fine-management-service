import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FineEvent } from '../enums/fine-event.enum';

export class DeleteFineEvent extends BaseDomainEvent<void> {
  constructor() {
    super(FineEvent.FINE_DELETED);
  }
}

import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FineEvent } from '../enums/fine-event.enum';
import { Fine as FineEntity } from '../entities/fine.entity';

export class CreatedFineEvent extends BaseDomainEvent<FineEntity> {
  constructor(payload: FineEntity) {
    super(FineEvent.FINE_CREATED, payload);
  }
}

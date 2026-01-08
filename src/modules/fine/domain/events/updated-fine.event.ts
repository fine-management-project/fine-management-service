import { BaseDomainEvent } from 'src/common/domain/base.domain.event.entity';
import { FineEvent } from '../enums/fine-event.enum';
import { Fine as FineEntity } from '../entities/fine.entity';

export type UpdateFineEventPayload = {
  old: FineEntity;
  new: FineEntity;
};

export class UpdatedFineEvent extends BaseDomainEvent<UpdateFineEventPayload> {
  constructor(payload: UpdateFineEventPayload) {
    super(FineEvent.FINE_UPDATED, payload);
  }
}

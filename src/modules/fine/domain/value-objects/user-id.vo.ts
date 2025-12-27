import { EntityId } from '../../../../common/value-objects/entity-id.vo';

export class UserId extends EntityId {
  constructor(value: string) {
    super(value);
  }

  static create(value?: string): UserId {
    return new UserId(value || EntityId.generateId());
  }
}

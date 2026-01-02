import { EntityId } from './entity-id.vo';

export class OptionId extends EntityId {
  constructor(value: string) {
    super(value);
  }

  static create(value?: string): OptionId {
    return new OptionId(value || EntityId.generateId());
  }
}

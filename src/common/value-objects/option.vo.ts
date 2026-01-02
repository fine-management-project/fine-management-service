import { InvalidValueProvidedException } from '../exceptions/common.exceptions';
import { EntityId } from './entity-id.vo';

export class Option<T> {
  private readonly _id: EntityId;
  private readonly _value: T;
  private readonly _label: string;

  constructor(id: EntityId, value: T, label: string) {
    this.validate(label);

    this._id = id;
    this._value = value;
    this._label = label;
  }

  // Getters
  get id() {
    return this._id;
  }

  get value() {
    return this._value;
  }

  get label() {
    return this._label;
  }

  private validate(label: string) {
    if (!label.trim().length) {
      throw new InvalidValueProvidedException(
        'Label should be at least 1 character long!',
      );
    }
  }

  public toString() {
    return `Option: ${this.id.toString()}, ${JSON.stringify(this.value)}, ${
      this.label
    }`;
  }
}

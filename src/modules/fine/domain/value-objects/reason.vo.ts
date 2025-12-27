import { InvalidReasonLengthException } from '../exceptions/reason.exceptions';

const MIN_LENGTH = 20;

export class Reason {
  private readonly _value: string;

  constructor(value: string) {
    this.validate(value);
    this._value = value;
  }

  // Getters
  get value() {
    return this._value;
  }

  private validate(value: string) {
    const trimmedValue = value.trim();

    if (trimmedValue.length < MIN_LENGTH) {
      throw new InvalidReasonLengthException(MIN_LENGTH);
    }
  }

  public isEqual(newValue: Reason) {
    return this.value === newValue.value;
  }

  public toString() {
    return `Reason: ${this.value}`;
  }
}

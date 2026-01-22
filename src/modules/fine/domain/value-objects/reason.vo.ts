import { InvalidReasonLengthException } from '../exceptions/reason.exceptions';

export const MIN_REASON_LENGTH = 20;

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

    if (trimmedValue.length < MIN_REASON_LENGTH) {
      throw new InvalidReasonLengthException(MIN_REASON_LENGTH);
    }
  }

  public isEqual(newValue: Reason) {
    return this.value === newValue.value;
  }

  public toString() {
    return `Reason: ${this.value}`;
  }
}

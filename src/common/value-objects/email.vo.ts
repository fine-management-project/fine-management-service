import {
  EmptyEmailException,
  InvalidEmailFormatException,
} from '../exceptions/value-objects/email.vo.exception';

export const EMAIL_REGEXP = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export class Email {
  private readonly _value: string;

  constructor(value: string) {
    this.validate(value);
    this._value = value;
  }

  private validate(value: string) {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      throw new EmptyEmailException();
    }

    if (!EMAIL_REGEXP.test(trimmedValue)) {
      throw new InvalidEmailFormatException();
    }
  }

  get value() {
    return this._value;
  }

  public isEqual(newValue: Email) {
    return this.value === newValue.value;
  }

  public toString() {
    return `Email: ${this.value}`;
  }
}

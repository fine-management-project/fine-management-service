import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../domain-exception';

export class EmptyEmailException extends DomainException {
  constructor() {
    super(
      'The empty string cannot be used as an email!',
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class InvalidEmailFormatException extends DomainException {
  constructor() {
    super(
      'There is something wrong with the format of the email!',
      HttpStatus.BAD_REQUEST,
    );
  }
}

import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class InvalidReasonLengthException extends DomainException {
  constructor(length: number) {
    super(
      `Reason should be at least ${length} characters long!`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

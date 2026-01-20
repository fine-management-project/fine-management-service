import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class IncorrectEventPayloadException extends DomainException {
  constructor() {
    super(`Incorrect event payload was provided!`, HttpStatus.BAD_REQUEST);
  }
}

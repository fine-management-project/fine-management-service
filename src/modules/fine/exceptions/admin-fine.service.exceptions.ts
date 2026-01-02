import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class CannotCreateFineException extends DomainException {
  constructor() {
    super('Cannot create the fine!', HttpStatus.BAD_REQUEST);
  }
}

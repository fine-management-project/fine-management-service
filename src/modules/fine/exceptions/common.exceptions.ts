import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class CannotFindFineByIdException extends DomainException {
  constructor() {
    super('Cannot find the request fine!', HttpStatus.BAD_REQUEST);
  }
}

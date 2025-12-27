import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class CannotUpdatePaidFineException extends DomainException {
  constructor() {
    super(`Paid fines cannot be updated!`, HttpStatus.BAD_REQUEST);
  }
}

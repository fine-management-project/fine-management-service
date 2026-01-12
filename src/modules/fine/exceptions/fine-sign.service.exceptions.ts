import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class NoFineDocumentToSignException extends DomainException {
  constructor() {
    super('There is not fine document to sign!', HttpStatus.BAD_REQUEST);
  }
}

export class FineAlreadySignedException extends DomainException {
  constructor() {
    super('This fine is already signed!', HttpStatus.BAD_REQUEST);
  }
}

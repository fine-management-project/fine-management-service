import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';

export class CannotCreateFineException extends DomainException {
  constructor() {
    super('Cannot create the fine!', HttpStatus.BAD_REQUEST);
  }
}

export class CannotUpdateFineException extends DomainException {
  constructor() {
    super('Cannot update the fine!', HttpStatus.BAD_REQUEST);
  }
}

export class CannotSetStatusDirectlyException extends DomainException {
  constructor(status: string) {
    super(
      `Cannot set ${status} directly! Only ${FineStatusEnum.NEW} and ${FineStatusEnum.CLOSED} can be set.`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class CannotDeleteFineException extends DomainException {
  constructor() {
    super(
      'Cannot delete the fine, it is being processed!',
      HttpStatus.BAD_REQUEST,
    );
  }
}

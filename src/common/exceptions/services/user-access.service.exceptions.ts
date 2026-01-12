import { HttpStatus } from '@nestjs/common';
import { DomainException } from '../domain-exception';

export class ForbiddenToProcessForUserException extends DomainException {
  constructor() {
    super(
      'It is forbidden to process for the current user!',
      HttpStatus.FORBIDDEN,
    );
  }
}

import { HttpStatus } from '@nestjs/common';
import { DomainException } from 'src/common/exceptions/domain-exception';

export class CannotDownloadFileFromS3Exception extends DomainException {
  constructor() {
    super(
      'Cannot download file form file storage exception!',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }
}

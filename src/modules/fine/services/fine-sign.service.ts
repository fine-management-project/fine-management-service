import { Inject, Injectable } from '@nestjs/common';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { CannotFindFineByIdException } from '../exceptions/common.exceptions';
import { UserId } from '../domain/value-objects/user-id.vo';
import { Email } from 'src/common/value-objects/email.vo';
import { UserAccessService } from 'src/common/services/user-access.service';
import { DocumentSignService } from 'src/integrations/document-sign/document-sign.service';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { CannotUpdateFineException } from '../exceptions/admin-fine.service.exceptions';
import {
  NoFineDocumentToSignException,
  FineAlreadySignedException,
} from '../exceptions/fine-sign.service.exceptions';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';
import { IFineRepository } from '../interfaces/fine.repository.interface';
import { S3Service } from 'src/integrations/s3/s3.service';
import { FineRepository } from '../repositories/fine.repository';
import { DocumentProcessorService } from 'src/integrations/document-processor/document-processor.service';
import { FinePrefix } from 'src/integrations/document-processor/enums/file-prefix.enum';

@Injectable()
export class FineSignService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IFineRepository &
      IAdminFineRepository &
      ICommonFineRepository,
    private readonly documentSignService: DocumentSignService,
    private readonly documentProcessorService: DocumentProcessorService,
    private readonly s3Service: S3Service,
    private readonly userAccessService: UserAccessService,
  ) {}

  async requestFineSign(
    id: string,
    userId: string,
    userEmail: string,
  ): Promise<FineEntity> {
    const fineId = new FineId(id);

    const fine = await this.fineRepository.getFineById(fineId);

    if (!fine) throw new CannotFindFineByIdException();

    this.userAccessService.validateCanUserProcessFine(
      fine,
      new UserId(userId),
      [],
      false,
    );

    const email = new Email(userEmail);

    if (!fine.fineDocUrl) throw new NoFineDocumentToSignException();

    if (!!fine.fineDocSignedUrl && fine.status.isReadyForPayment)
      throw new FineAlreadySignedException();

    await this.documentSignService.requestDocumentSign(
      await this.s3Service.getPresignedDownloadUrl(
        this.documentProcessorService.generateFileKey(fine, FinePrefix.raw),
      ),
      email,
      fine.id,
    );

    fine.updateStatus(new FineStatus(FineStatusEnum.PROCESSING_SIGNING));

    const updatedFine = await this.fineRepository.updateFine(fine);

    if (!updatedFine) throw new CannotUpdateFineException();

    return updatedFine;
  }

  async fineSignedSuccessfullyHandler() {
    console.log('success');
  }

  async fineSignDeclinedHandler() {
    console.log('error');
  }
}

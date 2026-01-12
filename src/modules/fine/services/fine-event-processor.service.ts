import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { FineEvent } from '../domain/enums/fine-event.enum';
import { CreatedFineEvent } from '../domain/events/created-fine.event';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';
import { DocumentProcessorService } from '../../../integrations/document-processor/document-processor.service';
import { CannotUpdateFineException } from '../exceptions/admin-fine.service.exceptions';
import { FinePrefix } from '../../../integrations/document-processor/enums/file-prefix.enum';
import { FineRepository } from '../repositories/fine.repository';
import { UpdatedFineEvent } from '../domain/events/updated-fine.event';

@Injectable()
export class FineEventProcessorService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IAdminFineRepository &
      ICommonFineRepository,
    private readonly documentProcessor: DocumentProcessorService,
  ) {}

  @OnEvent(FineEvent.FINE_CREATED)
  async onCreateFineHandler(event: CreatedFineEvent): Promise<void> {
    const fine = event.payload;

    fine.updateStatus(new FineStatus(FineStatusEnum.PROCESSING_DOCUMENT));

    const updatedFine = await this.fineRepository.updateFine(fine);

    if (!updatedFine) throw new CannotUpdateFineException();

    const document = await this.documentProcessor.createDocument(updatedFine);
    const key = this.documentProcessor.generateFileKey(
      updatedFine,
      FinePrefix.raw,
    );

    const s3Url = await this.documentProcessor.saveDocument(
      updatedFine.id,
      key,
      document,
    );

    fine.updateFineDocUrl(new URL(s3Url));

    await this.fineRepository.updateFine(fine);
  }

  @OnEvent(FineEvent.FINE_UPDATED)
  async onUpdateFineHandler(event: UpdatedFineEvent): Promise<void> {
    const oldFine = event.payload.old;
    const newFine = event.payload.new;

    if (oldFine.fineDocUrl)
      await this.documentProcessor.deleteDocument(
        this.documentProcessor.generateFileKey(oldFine, FinePrefix.raw),
      );
    if (oldFine.fineDocSignedUrl)
      await this.documentProcessor.deleteDocument(
        this.documentProcessor.generateFileKey(oldFine, FinePrefix.signed),
      );

    newFine.updateStatus(new FineStatus(FineStatusEnum.PROCESSING_DOCUMENT));

    const updatedFine = await this.fineRepository.updateFine(newFine);

    if (!updatedFine) throw new CannotUpdateFineException();

    const document = await this.documentProcessor.createDocument(updatedFine);
    const key = this.documentProcessor.generateFileKey(
      updatedFine,
      FinePrefix.raw,
    );

    const s3Url = await this.documentProcessor.saveDocument(
      updatedFine.id,
      key,
      document,
    );

    updatedFine.updateFineDocUrl(new URL(s3Url));

    await this.fineRepository.updateFine(updatedFine);
  }
}

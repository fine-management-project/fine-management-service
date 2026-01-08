import { Inject, Injectable } from '@nestjs/common';
import { S3Service } from 'src/integrations/s3/s3.service';
import { Fine as FineEntity } from '../../domain/entities/fine.entity';
import { FineRepository } from '../../repositories/fine.repository';
import { IAdminFineRepository } from '../../interfaces/admin-fine.repository.interface';
import {
  MimeType,
  MimeTypeToFileType,
} from 'src/integrations/s3/enums/mime-type.enum';
import { FinePrefix } from './enums/file-prefix.enum';
import { ICommonFineRepository } from '../../interfaces/common-fine.repository.interface';
import { CannotFindFineByIdException } from '../../exceptions/common.exceptions';
import { FineId } from '../../domain/value-objects/fine-id.vo';
import { FineStatus } from '../../domain/value-objects/fine-status.vo';
import { FineStatusEnum } from '../../domain/enums/fine-status.enum';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');

@Injectable()
export class DocumentProcessorService {
  constructor(
    private readonly s3Service: S3Service,
    @Inject(FineRepository)
    private readonly fineRepository: IAdminFineRepository &
      ICommonFineRepository,
  ) {}

  async createDocument(fine: FineEntity): Promise<Buffer> {
    const pdfBuffer: Buffer = await new Promise((resolve) => {
      const doc = new PDFDocument({
        size: 'A4',
        bufferPages: true,
      });

      doc.fontSize(25).text(`Fine ID: ${fine.id.value}`, 100, 100);
      doc.fontSize(15).text(`User ID: ${fine.userId}`, 100, 200);
      doc.fontSize(15).text(`Issuer ID: ${fine.issuerId}`, 100, 250);
      doc.fontSize(15).text(`Type: ${fine.type}`, 100, 300);
      doc.fontSize(15).text(`Reason: ${fine.reason.value}`, 100, 350);
      doc
        .fontSize(25)
        .text(`Amount: ${fine.amount.value} ${fine.currency}`, 100, 400);
      doc.fontSize(15).text(`Created At: ${fine.createdAt}`, 100, 450);

      const yPos = 500;

      doc.fontSize(12).text('Client:', 100, yPos);
      doc.text('{{signer:signature}}', 100, yPos + 20);
      doc.text('________________________', 100, yPos + 25);
      doc.fontSize(10).text('Date: {{signer:date}}', 100, yPos + 45);

      const chunks: Uint8Array<ArrayBufferLike>[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.end();
    });

    return pdfBuffer;
  }

  generateFileKey(
    fine: FineEntity,
    prefix: FinePrefix,
    mimeType: MimeType = MimeType.pdf,
  ): string {
    return `${prefix}/fine_${fine.id.value}_${fine.createdAt.toISOString()}${
      MimeTypeToFileType[mimeType]
    }`;
  }

  async saveDocument(
    fineId: FineId,
    key: string,
    buffer: Buffer,
  ): Promise<void> {
    const url = await this.s3Service.uploadFile(buffer, key, MimeType.pdf);

    const fine = await this.fineRepository.getFineById(fineId);

    if (!fine) throw new CannotFindFineByIdException();

    fine.updateFineDocUrl(new URL(url));

    await this.fineRepository.updateFine(fine);
  }

  async deleteDocument(fineId: FineId, key: string) {
    const fine = await this.fineRepository.getFineById(fineId);

    if (!fine) throw new CannotFindFineByIdException();

    fine.updateStatus(new FineStatus(FineStatusEnum.NEW));

    await this.s3Service.deleteFile(key);
    await this.fineRepository.updateFine(fine);
  }
}

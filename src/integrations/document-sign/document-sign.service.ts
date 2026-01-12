import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { Email } from 'src/common/value-objects/email.vo';
import {
  CreateSignTemplateRequestPayload,
  SubmissionRequestPayload,
} from './types';
import { TEMPLATE_NAME } from './constants';
import { FineSignatureRoles } from './enum/fine-signature-roles.enum';
import { FineId } from 'src/modules/fine/domain/value-objects/fine-id.vo';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import FormData = require('form-data');

@Injectable()
export class DocumentSignService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async requestDocumentSign(
    document: Buffer,
    userEmail: Email,
    fineId: FineId,
  ): Promise<void> {
    const templateId = await this.createDocument(document, userEmail, fineId);

    console.log('TEMPLATE ID', templateId);

    //await this.createSubmission(fineId, templateId, userEmail);
  }

  private async createDocument(
    document: Buffer,
    userEmail: Email,
    fineId: FineId,
  ) {
    const payload: CreateSignTemplateRequestPayload = {
      title: TEMPLATE_NAME + fineId.value,
      file: document.toString('base64'),
      signers: [
        {
          role: FineSignatureRoles.signer,
          email: userEmail.value,
        },
      ],
    };

    // const form = new FormData();

    // form.append('file', document, {
    //   filename: TEMPLATE_NAME + fineId.value,
    //   contentType: 'application/pdf',
    //   knownLength: document.length,
    // });
    // form.append(
    //   'signers',
    //   JSON.stringify([{ email: userEmail, role: 'signer' }]),
    // );

    const documentResposne = await firstValueFrom(
      this.httpService.post('/app/api/v1/document/create', payload, {}),
    );

    console.log('documentResposne', documentResposne);

    return '';
  }

  private async createSubmission(
    fineId: FineId,
    templateId: string,
    userEmail: Email,
  ) {
    const payload: SubmissionRequestPayload = {
      template_id: templateId,
      external_id: fineId.value,
      submitters: [
        {
          role: FineSignatureRoles.signer,
          email: userEmail.value,
        },
      ],
    };

    const submissionResponse = await firstValueFrom(
      this.httpService.post('/submissions;', payload),
    );

    return submissionResponse.data;
  }

  async downloadSignedDocument(url: string) {
    return await firstValueFrom(
      this.httpService.get<Buffer>(url, {
        responseType: 'stream',
      }),
    );
  }
}

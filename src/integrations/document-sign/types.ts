import { FineSignatureFieldsTypes } from './enum/fine-signature-fields-types.enum';
import { FineSignatureFields } from './enum/fine-signature-fields.enum';
import { FineSignatureRoles } from './enum/fine-signature-roles.enum';
import { SignatureAreaAttachmentType } from './enum/signature-area-attachment-type.enum';

export type SignatureArea = {
  attachment_type: SignatureAreaAttachmentType;
  text_anchor: FineSignatureFields;
};

export type SignatureField = {
  name: string;
  type: FineSignatureFieldsTypes;
  role: FineSignatureRoles;
  areas: SignatureArea[];
};

export type SignatureSubmitter = {
  role: FineSignatureRoles;
  email: string;
};

export type SignatureDocument = {
  file: string;
  fields?: SignatureField[];
};

export type SubmissionRequestPayload = {
  template_id: string;
  external_id: string;
  submitters: SignatureSubmitter[];
};

export type CreateSignTemplateRequestPayload = {
  // file in base64 encoding
  file: string;
  title: string;
  signers: SignatureSubmitter[];
};

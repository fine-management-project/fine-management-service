export enum MimeType {
  pdf = 'application/pdf',
}

export const MimeTypeToFileType: Record<MimeType, string> = {
  [MimeType.pdf]: '.pdf',
} as const;

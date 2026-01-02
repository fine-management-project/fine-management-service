import { FineStatus as FineStatusGenerated } from 'src/integrations/generated/prisma/enums';
import { FineStatusEnum } from '../../domain/enums/fine-status.enum';

export const fineStatusGeneratedToFineStatusMap: Record<
  FineStatusGenerated,
  FineStatusEnum
> = {
  [FineStatusGenerated.NEW]: FineStatusEnum.NEW,
  [FineStatusGenerated.PROCESSING_DOCUMENT]: FineStatusEnum.PROCESSING_DOCUMENT,
  [FineStatusGenerated.READY_FOR_SIGNING]: FineStatusEnum.READY_FOR_SIGNING,
  [FineStatusGenerated.PROCESSING_SIGNING]: FineStatusEnum.PROCESSING_SIGNING,
  [FineStatusGenerated.READY_FOR_PAYMENT]: FineStatusEnum.READY_FOR_PAYMENT,
  [FineStatusGenerated.PROCESSING_PAYMENT]: FineStatusEnum.PROCESSING_PAYMENT,
  [FineStatusGenerated.PAID]: FineStatusEnum.PAID,
  [FineStatusGenerated.CLOSED]: FineStatusEnum.CLOSED,
} as const;

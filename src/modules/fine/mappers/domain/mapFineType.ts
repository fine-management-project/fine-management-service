import { FineTypeEnum } from '../../domain/enums/fine-type.enum';
import { FineType as FineTypeGenerated } from 'src/integrations/generated/prisma/enums';

export const fineTypeGeneratedToFineTypeMap: Record<
  FineTypeGenerated,
  FineTypeEnum
> = {
  [FineTypeGenerated.TRAFFIC]: FineTypeEnum.TRAFFIC,
  [FineTypeGenerated.TAX]: FineTypeEnum.TAX,
  [FineTypeGenerated.ENVIRONMENTAL]: FineTypeEnum.ENVIRONMENTAL,
  [FineTypeGenerated.CORPORATE]: FineTypeEnum.CORPORATE,
  [FineTypeGenerated.CONTEMPT]: FineTypeEnum.CONTEMPT,
} as const;

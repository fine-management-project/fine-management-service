import { ApiProperty } from '@nestjs/swagger';
import { Currency } from 'src/integrations/generated/prisma/enums';
import { FineStatusEnum } from 'src/modules/fine/domain/enums/fine-status.enum';
import { FineTypeEnum } from 'src/modules/fine/domain/enums/fine-type.enum';

export class BasicFineResponse {
  @ApiProperty({
    description: 'Fine Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    description: 'User Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  userId!: string;

  @ApiProperty({
    description: 'Issuer Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  issuerId!: string;

  @ApiProperty({
    description: 'Reason',
    example: 'Any reason for reason.',
    minLength: 20,
  })
  reason!: string;

  @ApiProperty({
    description: 'Amount',
    example: 'Any reason for reason.',
  })
  amount!: number;

  @ApiProperty({
    description: 'Currency',
    example: 'Currency: USD, UAH, EUR',
  })
  currency!: Currency;

  @ApiProperty({
    description: 'Fine Type',
    example: 'TAX',
  })
  type!: FineTypeEnum;

  @ApiProperty({
    description: 'Fine Status',
    example: 'NEW',
  })
  status!: FineStatusEnum;

  @ApiProperty({
    description: 'Fine Doc URL - Document created for fine',
    example: 'http://test.com',
  })
  fineDocUrl!: string | null;

  @ApiProperty({
    description: 'Fine Doc Signed URL - Signed version of fine document',
    example: 'http://test.com',
  })
  fineDocSignedUrl!: string | null;

  @ApiProperty({
    description: 'Fine creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt!: string;

  @ApiProperty({
    description: 'Fine last update timestamp',
    example: '2024-01-01T12:00:00.000Z',
  })
  updatedAt!: string;
}

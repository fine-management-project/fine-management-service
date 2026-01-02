import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { Currency } from 'src/modules/fine/domain/enums/currency.enum';
import { FineTypeEnum } from 'src/modules/fine/domain/enums/fine-type.enum';

export class CreateFineRequest {
  @ApiProperty({
    description: 'User Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: 'User Id must be a string!' })
  @IsNotEmpty({ message: 'User Id is required' })
  userId!: string;

  @ApiProperty({
    description: 'Issuer Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: 'Issuer Id must be a string!' })
  @IsNotEmpty({ message: 'Issuer Id is required' })
  issuerId!: string;

  @ApiProperty({
    description: 'Reason',
    example: 'Any reason for reason.',
    minLength: 20,
  })
  @IsString({ message: 'Reason must be a string' })
  @IsNotEmpty({ message: 'Reason is required' })
  reason!: string;

  @ApiProperty({
    description: 'Amount',
    example: 'Any reason for reason.',
  })
  @IsNumber()
  @IsNotEmpty({ message: 'Amount is required' })
  amount!: number;

  @ApiProperty({
    description: 'Currency',
    example: 'Currency: USD, UAH, EUR',
  })
  @IsString({ message: 'Currency must be a string' })
  @IsNotEmpty({ message: 'Currency is required' })
  currency!: Currency;

  @ApiProperty({
    description: 'Fine Type',
    example: 'TAX',
  })
  @IsString({ message: 'Fine type should be a string!' })
  @IsNotEmpty({ message: 'Fine type is required' })
  type!: FineTypeEnum;
}

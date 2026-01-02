import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { FineStatusEnum } from 'src/modules/fine/domain/enums/fine-status.enum';

export class UpdateFineStatusRequest {
  @ApiProperty({
    description: 'Fine Status. Either NEW or CLOSED',
    example: 'NEW',
  })
  @IsString({ message: 'Fine status should be a string!' })
  @IsNotEmpty({ message: 'Fine status is required' })
  status!: FineStatusEnum;
}

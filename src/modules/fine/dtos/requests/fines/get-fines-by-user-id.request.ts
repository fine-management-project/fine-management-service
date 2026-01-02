import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import {
  PaginationOptionsDto,
  SortingOptionsDto,
} from 'src/common/requests/base.request';
import { FineStatusEnum } from 'src/modules/fine/domain/enums/fine-status.enum';
import { FineTypeEnum } from 'src/modules/fine/domain/enums/fine-type.enum';

type GetFinesSortingParams = 'id' | 'createdAt' | 'updatedAt';

export class GetFinesFilters {
  @ApiProperty({
    description: 'Issuer Id',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsString({ message: 'Issuer Id must be a string!' })
  issuerId?: string;

  @ApiProperty({
    description: 'Fine Type',
    example: 'TAX',
  })
  @IsString({ message: 'Fine type should be a string!' })
  type?: FineTypeEnum;

  @ApiProperty({
    description: 'Fine Status',
    example: 'NEW',
  })
  @IsString({ message: 'Fine type should be a string!' })
  status?: FineStatusEnum;
}

export class GetFinesByUserIdRequest {
  @ApiProperty({
    description: 'Pagination options',
  })
  paginationOptions?: PaginationOptionsDto;

  @ApiProperty({
    description: 'Sorting options',
  })
  sortingOptions?: SortingOptionsDto<GetFinesSortingParams>;

  @ApiProperty({
    description: 'Filtering options',
  })
  filters?: GetFinesFilters;
}

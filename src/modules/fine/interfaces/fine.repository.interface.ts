import { PaginationOptions } from 'src/common/value-objects/pagination-options.vo';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { SortingOptions } from 'src/common/value-objects/sorting-options.vo';
import { UserId } from '../domain/value-objects/user-id.vo';
import { FineTypeEnum } from '../domain/enums/fine-type.enum';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { ICountedData } from 'src/common/interfaces/counted-data.interface';
import { Option } from 'src/common/value-objects/option.vo';

export interface IGetFinesFilters {
  fineId?: FineId;
  userId?: UserId;
  issuerId?: UserId;
  type?: FineTypeEnum;
  status?: FineStatus;
}

export type FinesSortingOptions = SortingOptions<
  'id' | 'createdAt' | 'updatedAt'
>;

export interface IFineRepository {
  getFineById(fineId: FineId): Promise<FineEntity | null>;
  getFines(
    filters: IGetFinesFilters,
    pagination?: PaginationOptions,
    sorting?: FinesSortingOptions,
  ): Promise<ICountedData<FineEntity>>;
  getFineTypes(): Option<FineTypeEnum>[];
}

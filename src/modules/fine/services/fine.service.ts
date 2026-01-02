import { Inject, Injectable } from '@nestjs/common';
import { FineRepository } from '../repositories/fine.repository';
import { Fine as FineEntity } from '../domain/entities/fine.entity';
import {
  FinesSortingOptions,
  IFineRepository,
  IGetFinesFilters,
} from '../interfaces/fine.repository.interface';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { ForbiddenToProcessFineException } from '../exceptions/fine.service.exceptions';
import { UserAccessService } from 'src/common/services/user-access.service';
import { UserId } from '../domain/value-objects/user-id.vo';
import { Role } from 'src/common/types/role';
import { GetFinesByUserIdRequest } from '../dtos/requests/fines/get-fines-by-user-id.request';
import { PaginationOptions } from 'src/common/value-objects/pagination-options.vo';
import { SortingOptions } from 'src/common/value-objects/sorting-options.vo';
import { Param } from 'src/common/value-objects/param.vo';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { ICountedData } from 'src/common/interfaces/counted-data.interface';
import { CannotFindFineByIdException } from '../exceptions/common.exceptions';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';

@Injectable()
export class FineService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IFineRepository & ICommonFineRepository,
    @Inject() private readonly userAccessService: UserAccessService,
  ) {}

  async getFineById(
    fineId: string,
    userId: string,
    userRoles: Role[],
  ): Promise<FineEntity> {
    const convertedFineId = new FineId(fineId);

    const fine = await this.fineRepository.getFineById(convertedFineId);

    if (!fine) throw new CannotFindFineByIdException();

    const canUserProcessFine = this.userAccessService.canUserProcessFine(
      fine,
      new UserId(userId),
      userRoles,
    );

    if (!canUserProcessFine) throw new ForbiddenToProcessFineException();

    return fine;
  }

  async getFinesByUserId(
    userId: string,
    requestBody: GetFinesByUserIdRequest,
  ): Promise<ICountedData<FineEntity>> {
    const pagination = new PaginationOptions(
      requestBody.paginationOptions?.limit,
      requestBody.paginationOptions?.offset,
    );

    let sortingOptions: FinesSortingOptions | undefined = undefined;

    if (requestBody.sortingOptions)
      sortingOptions = new SortingOptions(
        new Param(requestBody.sortingOptions.key),
        requestBody.sortingOptions.direction,
      );

    const filters: IGetFinesFilters = {
      userId: new UserId(userId),
    };

    if (requestBody.filters?.issuerId) {
      filters.issuerId = new UserId(requestBody.filters.issuerId);
    }

    if (requestBody.filters?.type) {
      filters.type = requestBody.filters.type;
    }

    if (requestBody.filters?.status) {
      filters.status = new FineStatus(requestBody.filters.status);
    }

    return this.fineRepository.getFines(filters, pagination, sortingOptions);
  }

  async getFineTypes() {
    return this.fineRepository.getFineTypes();
  }
}

import { ICountedData } from './../../../common/interfaces/counted-data.interface';
import {
  FinesSortingOptions,
  IFineRepository,
  IGetFinesFilters,
} from './../interfaces/fine.repository.interface';
import { Injectable } from '@nestjs/common';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { PrismaService } from 'src/integrations/prisma/prisma.service';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { BaseRepository } from 'src/common/repository/base.repository';
import { PaginationOptions } from 'src/common/value-objects/pagination-options.vo';
import { FineId } from '../domain/value-objects/fine-id.vo';
import {
  Fine as FineGenerated,
  FineType,
} from 'src/integrations/generated/prisma/client';
import { fineTypeGeneratedToFineTypeMap } from '../mappers/domain/mapFineType';
import { fineStatusGeneratedToFineStatusMap } from '../mappers/domain/mapFineStatus';
import { Option } from 'src/common/value-objects/option.vo';
import { FineTypeEnum } from '../domain/enums/fine-type.enum';
import { OptionId } from 'src/common/value-objects/option-id.vo';
import { generatedCurrencyToCurrencyMap } from '../mappers/domain/mapCurrency';
import { SortingDirection } from 'src/common/value-objects/sorting-options.vo';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';

@Injectable()
export class FineRepository
  extends BaseRepository<FineEntity>
  implements IAdminFineRepository, IFineRepository, ICommonFineRepository
{
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async getFineById(fineId: FineId): Promise<FineEntity | null> {
    return this.executeOperation(
      'get fine by id',
      async (): Promise<FineEntity | null> => {
        const fine: FineGenerated | null =
          await this.prismaService.fine.findUnique({
            where: {
              id: fineId.value,
            },
          });

        return fine ? this.mapToEntity(fine) : null;
      },
    );
  }

  getFines(
    filters: IGetFinesFilters,
    pagination?: PaginationOptions,
    sorting?: FinesSortingOptions,
  ): Promise<ICountedData<FineEntity>> {
    return this.executeOperation(
      'get fines',
      async (): Promise<ICountedData<FineEntity>> => {
        const sortingParam = sorting?.param ? sorting?.param.value : undefined;
        const orderBy = {};

        if (sortingParam) {
          orderBy[sortingParam] = sorting?.direction ?? SortingDirection.DESC;
        }

        const filter = {
          id: filters.fineId?.value,
          userId: filters.userId?.value,
          issuerId: filters.issuerId?.value,
          type: filters.type,
          status: filters.status?.value,
        };

        const [total, fines] = await this.prismaService.$transaction([
          this.prismaService.fine.count({ where: filter }),
          this.prismaService.fine.findMany({
            where: filter,
            skip: pagination?.offset,
            take: pagination?.limit,
            orderBy,
          }),
        ]);

        return { data: fines.map(this.mapToEntity), total };
      },
    );
  }

  updateFine(payload: FineEntity): Promise<FineEntity | null> {
    return this.executeOperation(
      'update fine',
      async (): Promise<FineEntity | null> => {
        const fine: FineGenerated = await this.prismaService.fine.update({
          data: {
            id: payload.id.value,
            userId: payload.userId.value,
            issuerId: payload.issuerId.value,
            reason: payload.reason.value,
            amount: payload.amount.value,
            type: payload.type,
            status: payload.status.value,
            currency: payload.currency,
            fineDocUrl: payload.fineDocUrl?.href ?? null,
            fineDocSignedUrl: payload.fineDocSignedUrl?.href ?? null,
          },
          where: {
            id: payload.id.value,
          },
        });

        return fine ? this.mapToEntity(fine) : null;
      },
    );
  }

  deleteFine(id: FineId): Promise<void> {
    return this.executeOperation('delete fine', async (): Promise<void> => {
      await this.prismaService.fine.delete({
        where: {
          id: id.value,
        },
      });
    });
  }

  async createFine(payload: FineEntity): Promise<FineEntity | null> {
    return this.executeOperation(
      'create fine',
      async (): Promise<FineEntity | null> => {
        const fine: FineGenerated | null = await this.prismaService.fine.create(
          {
            data: {
              userId: payload.userId.value,
              issuerId: payload.issuerId.value,
              reason: payload.reason.value,
              amount: payload.amount.value,
              type: payload.type,
              status: payload.status.value,
              currency: payload.currency,
              fineDocUrl: payload.fineDocUrl?.href ?? null,
              fineDocSignedUrl: payload.fineDocSignedUrl?.href ?? null,
            },
          },
        );

        return fine ? this.mapToEntity(fine) : null;
      },
    );
  }

  getFineTypes(): Option<FineTypeEnum>[] {
    this.loggerService.log({
      message: 'Repository Operation - get fine types - started',
    });

    return Object.entries(FineType).map(
      ([key, value]): Option<FineTypeEnum> =>
        new Option<FineTypeEnum>(
          new OptionId(key),
          fineTypeGeneratedToFineTypeMap[value],
          value,
        ),
    );
  }

  protected mapToEntity(value: FineGenerated): FineEntity {
    return FineEntity.fromData({
      ...value,
      type: fineTypeGeneratedToFineTypeMap[value.type],
      status: fineStatusGeneratedToFineStatusMap[value.status],
      currency: generatedCurrencyToCurrencyMap[value.currency],
    });
  }
}

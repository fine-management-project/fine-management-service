import { Inject, Injectable } from '@nestjs/common';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { FineRepository } from '../repositories/fine.repository';
import { CreateFineRequest } from '../dtos/requests/fines/create-fine.request';
import { UserId } from '../domain/value-objects/user-id.vo';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { Amount } from '../domain/value-objects/amount.vo';
import { Fine as FineEntity } from '../domain/entities/fine.entity';
import { Reason } from '../domain/value-objects/reason.vo';
import {
  CannotCreateFineException,
  CannotSetStatusDirectlyException,
  CannotUpdateFineException,
} from '../exceptions/admin-fine.service.exceptions';
import { UpdateFineCommonFieldsRequest } from '../dtos/requests/fines/update-fine-common-fields.request';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { ICommonFineRepository } from '../interfaces/common-fine.repository.interface';
import { CannotFindFineByIdException } from '../exceptions/common.exceptions';
import { CannotUpdateCommonFineFieldsException } from '../domain/exceptions/fine.exceptions';
import { UpdateFineStatusRequest } from '../dtos/requests/fines/update-fine-status.request';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';

@Injectable()
export class AdminFineService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IAdminFineRepository &
      ICommonFineRepository,
  ) {}

  async createFine(
    createFineRequestDto: CreateFineRequest,
  ): Promise<FineEntity> {
    const userId = new UserId(createFineRequestDto.userId);
    const issuerId = new UserId(createFineRequestDto.issuerId);
    const reason = new Reason(createFineRequestDto.reason);
    const status = new FineStatus();
    const amount = new Amount(createFineRequestDto.amount);

    const fineEntity = FineEntity.create(
      userId,
      issuerId,
      reason,
      amount,
      createFineRequestDto.type,
      status,
      createFineRequestDto.currency,
    );

    const createdFine = await this.fineRepository.createFine(fineEntity);

    if (!createdFine) throw new CannotCreateFineException();

    return createdFine;
  }

  async updateFineCommonFields(
    fineId: string,
    updateFineCommonFieldsRequest: UpdateFineCommonFieldsRequest,
  ): Promise<FineEntity> {
    const convertedFineId = new FineId(fineId);

    const foundFine = await this.fineRepository.getFineById(convertedFineId);

    if (!foundFine) throw new CannotFindFineByIdException();

    const newReason = new Reason(updateFineCommonFieldsRequest.reason);
    foundFine.updateReason(newReason);

    const newAmount = new Amount(updateFineCommonFieldsRequest.amount);
    foundFine.updateAmount(newAmount);

    foundFine.updateCurrency(updateFineCommonFieldsRequest.currency);
    foundFine.updateType(updateFineCommonFieldsRequest.type);

    const updatedFine = await this.fineRepository.updateFine(foundFine);

    if (!updatedFine) throw new CannotUpdateCommonFineFieldsException();

    return updatedFine;
  }

  async updateFineStatus(
    fineId: string,
    updateFineStatusRequest: UpdateFineStatusRequest,
  ): Promise<FineEntity> {
    const convertedFineId = new FineId(fineId);

    if (
      !(
        updateFineStatusRequest.status === FineStatusEnum.NEW ||
        updateFineStatusRequest.status === FineStatusEnum.CLOSED
      )
    ) {
      throw new CannotSetStatusDirectlyException(
        updateFineStatusRequest.status,
      );
    }

    const fineStatus = new FineStatus(updateFineStatusRequest.status);

    const foundFine = await this.fineRepository.getFineById(convertedFineId);

    if (!foundFine) throw new CannotFindFineByIdException();

    foundFine.updateStatus(fineStatus);

    const updatedFine = await this.fineRepository.updateFine(foundFine);

    if (!updatedFine) throw new CannotUpdateFineException();

    return updatedFine;
  }

  async deleteFine(fineId: string) {
    const convertedFineId = new FineId(fineId);

    await this.fineRepository.deleteFine(convertedFineId);
  }
}

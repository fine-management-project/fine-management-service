import { Inject, Injectable } from '@nestjs/common';
import { IAdminFineRepository } from '../interfaces/admin-fine.repository.interface';
import { FineRepository } from '../repositories/fine.repository';
import { CreateFineRequest } from '../dtos/requests/fines/create-fine.request';
import { UserId } from '../domain/value-objects/user-id.vo';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { Amount } from '../domain/value-objects/amount.vo';
import { Fine as FineEntity } from '../domain/entities/fine.entity';
import { Reason } from '../domain/value-objects/reason.vo';
import { CannotCreateFineException } from '../exceptions/admin-fine.service.exceptions';

@Injectable()
export class AdminFineService {
  constructor(
    @Inject(FineRepository)
    private readonly fineRepository: IAdminFineRepository,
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
}

import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { BasicFineResponse } from '../../dtos/responses/fines/fine.response';

export class FineResponseMapper {
  static toBasicFineResponse(fine: FineEntity): BasicFineResponse {
    return {
      id: fine.id.value,
      userId: fine.userId.value,
      issuerId: fine.issuerId.value,
      reason: fine.reason.value,
      amount: fine.amount.value,
      currency: fine.currency,
      type: fine.type,
      status: fine.status.value,
      fineDocUrl: fine?.fineDocUrl?.href ?? null,
      fineDocSignedUrl: fine?.fineDocSignedUrl?.href ?? null,
      createdAt: fine.createdAt.toISOString(),
      updatedAt: fine.updatedAt.toISOString(),
    };
  }
}

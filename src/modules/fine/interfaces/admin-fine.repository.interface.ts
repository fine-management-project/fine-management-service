import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { FineId } from '../domain/value-objects/fine-id.vo';

export interface IAdminFineRepository {
  createFine(fine: FineEntity): Promise<FineEntity | null>;
  updateFine(fine: FineEntity): Promise<FineEntity | null>;
  deleteFine(fine: FineId): Promise<void>;
}

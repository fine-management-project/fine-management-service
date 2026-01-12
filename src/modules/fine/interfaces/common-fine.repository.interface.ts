import { FineId } from '../domain/value-objects/fine-id.vo';
import { Fine as FineEntity } from '../domain/entities/fine.entity';

export interface ICommonFineRepository {
  getFineById(fineId: FineId): Promise<FineEntity | null>;
  updateFine(fine: FineEntity): Promise<FineEntity | null>;
}

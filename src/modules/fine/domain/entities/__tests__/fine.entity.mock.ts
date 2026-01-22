import { Currency } from '../../enums/currency.enum';
import { FineStatusEnum } from '../../enums/fine-status.enum';
import { FineTypeEnum } from '../../enums/fine-type.enum';
import { Amount } from '../../value-objects/amount.vo';
import { FineId } from '../../value-objects/fine-id.vo';
import { FineStatus } from '../../value-objects/fine-status.vo';
import { Reason } from '../../value-objects/reason.vo';
import { UserId } from '../../value-objects/user-id.vo';
import { Fine } from '../fine.entity';

export const mockFineId = new FineId('fine-id');
export const mockUserId = new UserId('user-id');
export const mockIssuerId = new UserId('issuer-id');
export const mockReason = new Reason(
  'Some new testing reason with twenty or more characters!',
);
export const mockAmount = new Amount(10);
export const mockFineStatus = new FineStatus(FineStatusEnum.NEW);
export const mockPaidFineStatus = new FineStatus(FineStatusEnum.PAID);
export const createdAtMock = new Date('2026-01-22T13:54:47.776Z');
export const updatedAtMock = new Date('2026-01-22T13:54:47.776Z');
export const fineDocUrlMock = new URL('https://doc.com');
export const fineDocSignedUrlMock = new URL('https://doc.signed.com');

export const fineEntityMock = new Fine(
  mockFineId,
  mockUserId,
  mockIssuerId,
  mockReason,
  mockAmount,
  FineTypeEnum.TAX,
  mockFineStatus,
  Currency.USD,
  null,
  null,
  createdAtMock,
  updatedAtMock,
);

export const fineEntityPaidMock = new Fine(
  mockFineId,
  mockUserId,
  mockIssuerId,
  mockReason,
  mockAmount,
  FineTypeEnum.TAX,
  mockPaidFineStatus,
  Currency.USD,
  fineDocUrlMock,
  fineDocSignedUrlMock,
  createdAtMock,
  updatedAtMock,
);

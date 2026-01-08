import { Amount } from './../value-objects/amount.vo';
import { FineId } from 'src/modules/fine/domain/value-objects/fine-id.vo';
import { UserId } from '../value-objects/user-id.vo';
import { Reason } from '../value-objects/reason.vo';
import { FineTypeEnum } from '../enums/fine-type.enum';
import { FineStatus } from '../value-objects/fine-status.vo';
import { FineStatusEnum } from '../enums/fine-status.enum';
import {
  CannotUpdateCommonFineFieldsException,
  CannotUpdatePaidFineException,
} from '../exceptions/fine.exceptions';
import { Currency } from '../enums/currency.enum';
import { BaseDomainEntity } from 'src/common/domain/base.domain.entity';
import { UpdatedFineEvent } from '../events/updated-fine.event';

export class Fine extends BaseDomainEntity {
  constructor(
    private readonly _id: FineId,
    private readonly _userId: UserId,
    private readonly _issuerId: UserId,
    private _reason: Reason,
    private _amount: Amount,
    private _type: FineTypeEnum,
    private _status: FineStatus,
    private _currency: Currency,
    private _fineDocUrl: URL | null = null,
    private _fineDocSignedUrl: URL | null = null,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date(),
  ) {
    super();
  }

  // Getters
  get id() {
    return this._id;
  }

  get userId() {
    return this._userId;
  }

  get issuerId() {
    return this._issuerId;
  }

  get reason() {
    return this._reason;
  }

  get amount() {
    return this._amount;
  }

  get type() {
    return this._type;
  }

  get status() {
    return this._status;
  }

  get currency() {
    return this._currency;
  }

  get fineDocUrl() {
    return this._fineDocUrl;
  }

  get fineDocSignedUrl() {
    return this._fineDocSignedUrl;
  }

  get createdAt() {
    return this._createdAt;
  }

  get updatedAt() {
    return this._updatedAt;
  }

  get canBeUpdated() {
    return !this.status.isPaid;
  }

  get canCommonFieldsBeUpdated() {
    return (
      this.canBeUpdated &&
      !this.status.isPaid &&
      !this.status.isProcessingPayment &&
      !this.status.isProcessingDocument &&
      !this.status.isProcessingSigning &&
      !this.status.isReadyForPayment
    );
  }

  // Business logic
  duplicate() {
    return new Fine(
      this._id,
      this._userId,
      this._issuerId,
      this._reason,
      this._amount,
      this._type,
      this._status,
      this._currency,
      this._fineDocUrl,
      this._fineDocSignedUrl,
      this._createdAt,
      this._updatedAt,
    );
  }

  static create(
    userId: UserId,
    issuerId: UserId,
    reason: Reason,
    amount: Amount,
    type: FineTypeEnum,
    status: FineStatus,
    currency: Currency,
    fineDocUrl?: URL,
    fineDocSignedUrl?: URL,
  ) {
    const date = new Date();

    return new Fine(
      FineId.create(),
      userId,
      issuerId,
      reason,
      amount,
      type,
      status,
      currency,
      fineDocUrl,
      fineDocSignedUrl,
      date,
      date,
    );
  }

  static fromData(data: {
    id: string;
    userId: string;
    issuerId: string;
    reason: string;
    amount: number;
    type: FineTypeEnum;
    status: FineStatusEnum;
    currency: Currency;
    fineDocUrl?: string | null;
    fineDocSignedUrl?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  }): Fine {
    const {
      id,
      userId,
      issuerId,
      reason,
      amount,
      type,
      status,
      currency,
      fineDocUrl,
      fineDocSignedUrl,
      createdAt,
      updatedAt,
    } = data;

    return new Fine(
      FineId.create(id),
      UserId.create(userId),
      UserId.create(issuerId),
      new Reason(reason),
      new Amount(amount),
      type,
      new FineStatus(status),
      currency,
      !!fineDocUrl ? new URL(fineDocUrl) : null,
      !!fineDocSignedUrl ? new URL(fineDocSignedUrl) : null,
      createdAt,
      updatedAt,
    );
  }

  private resetStatusRelatedFields(oldFine: Fine) {
    const newStatus = new FineStatus(FineStatusEnum.NEW);

    if (!this.canBeUpdated || !this.status.canBeUpdated(newStatus))
      throw new CannotUpdatePaidFineException();

    this._status = newStatus;
    this._fineDocUrl = null;
    this._fineDocSignedUrl = null;

    this._updatedAt = new Date();

    this.addEvent(
      new UpdatedFineEvent({
        old: oldFine,
        new: this.duplicate(),
      }),
    );
  }

  public updateReason(newReason: Reason) {
    if (!this.canCommonFieldsBeUpdated)
      throw new CannotUpdateCommonFineFieldsException();

    const oldFine = { ...this };
    this._reason = newReason;
    this.resetStatusRelatedFields(oldFine);
  }

  public updateStatus(newStatus: FineStatus) {
    if (!this.canBeUpdated || !this.status.canBeUpdated(newStatus))
      throw new CannotUpdatePaidFineException();

    this._status = newStatus;
    this._updatedAt = new Date();
  }

  public updateType(newType: FineTypeEnum) {
    if (!this.canCommonFieldsBeUpdated)
      throw new CannotUpdateCommonFineFieldsException();

    if (this._type !== newType) {
      const oldFine = this.duplicate();
      this._type = newType;
      this.resetStatusRelatedFields(oldFine);
      this._updatedAt = new Date();
    }
  }

  public updateAmount(newAmount: Amount) {
    if (!this.canCommonFieldsBeUpdated)
      throw new CannotUpdateCommonFineFieldsException();

    if (!this._amount.isEqual(newAmount)) {
      const oldFine = this.duplicate();
      this._amount = newAmount;
      this.resetStatusRelatedFields(oldFine);
      this._updatedAt = new Date();
    }
  }

  public updateCurrency(newCurrency: Currency) {
    if (!this.canCommonFieldsBeUpdated)
      throw new CannotUpdateCommonFineFieldsException();

    if (this._currency !== newCurrency) {
      const oldFine = this.duplicate();
      this._currency = newCurrency;
      this.resetStatusRelatedFields(oldFine);
      this._updatedAt = new Date();
    }
  }

  public updateFineDocUrl(newFineDocUrl: URL) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    if (this._fineDocUrl?.href !== newFineDocUrl.href) {
      this._fineDocUrl = newFineDocUrl;
      this._fineDocSignedUrl = null;

      const newStatus = new FineStatus(FineStatusEnum.READY_FOR_SIGNING);
      this.updateStatus(newStatus);
      this._updatedAt = new Date();
    }
  }

  public updateFineDocSignedUrl(newFineDocSignedUrl: URL) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    if (this._fineDocSignedUrl?.href !== newFineDocSignedUrl.href) {
      this._fineDocSignedUrl = newFineDocSignedUrl;

      const newStatus = new FineStatus(FineStatusEnum.READY_FOR_PAYMENT);
      this.updateStatus(newStatus);
      this._updatedAt = new Date();
    }
  }

  public toString() {
    return `Fine: \r\n ${this.id.toString()}\r\n 
    ${this.userId.toString()}\r\n
    ${this.issuerId.toString()}\r\n
    ${this.reason.toString()}\r\n
    ${this.amount.toString()} ${this.currency}\r\n
    Type: ${this.type}\r\n
    ${this.status.toString()}\r\n
    Fine Doc URL: ${this.fineDocUrl?.toString()}\r\n
    Fine Doc Signed URL: ${this.fineDocSignedUrl?.toString()}\r\n
    Created At: ${this.createdAt.toISOString()}\r\n
    Updated At: ${this.updatedAt.toISOString()}\r\n`;
  }
}

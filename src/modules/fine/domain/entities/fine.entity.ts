import { Amount } from './../value-objects/amount.vo';
import { FineId } from 'src/modules/fine/domain/value-objects/fine-id.vo';
import { UserId } from '../value-objects/user-id.vo';
import { Reason } from '../value-objects/reason.vo';
import { FineTypeEnum } from '../enums/fine-type.enum';
import { FineStatus } from '../value-objects/fine-status.vo';
import { FineStatusEnum } from '../enums/fine-status.enum';
import { CannotUpdatePaidFineException } from '../exceptions/fine.exceptions';

export class Fine {
  constructor(
    private readonly _id: FineId,
    private readonly _userId: UserId,
    private readonly _issuerId: UserId,
    private _reason: Reason,
    private _amount: Amount,
    private _type: FineTypeEnum,
    private _status: FineStatus,
    private _fineDocUrl: URL | null = null,
    private _fineDocSignedUrl: URL | null = null,
    private readonly _createdAt: Date = new Date(),
    private _updatedAt: Date = new Date(),
  ) {}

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

  // Business logic
  static create(
    userId: UserId,
    issuerId: UserId,
    reason: Reason,
    amount: Amount,
    type: FineTypeEnum,
    status: FineStatus,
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
      new URL(fineDocUrl),
      new URL(fineDocSignedUrl),
      createdAt,
      updatedAt,
    );
  }

  private resetStatusRelatedFields() {
    const newStatus = new FineStatus(FineStatusEnum.NEW);

    if (!this.canBeUpdated || !this.status.canBeUpdated(newStatus, true))
      throw new CannotUpdatePaidFineException();

    this._status = newStatus;
    this._fineDocUrl = null;
    this._fineDocSignedUrl = null;

    this._updatedAt = new Date();
  }

  get canBeUpdated() {
    return !this.status.isPaid;
  }

  public updateReason(newReason: Reason) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    this._reason = newReason;
    this.resetStatusRelatedFields();
  }

  public updateStatus(newStatus: FineStatus, override = false) {
    if (!this.canBeUpdated || !this.status.canBeUpdated(newStatus, override))
      throw new CannotUpdatePaidFineException();

    this._status = newStatus;
    this._updatedAt = new Date();
  }

  public updateType(newType: FineTypeEnum) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    this._type = newType;
    this.resetStatusRelatedFields();
    this._updatedAt = new Date();
  }

  public updateFineDocUrl(newFineDocUrl: URL) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    this._fineDocUrl = newFineDocUrl;
    this._fineDocSignedUrl = null;

    const newStatus = new FineStatus(FineStatusEnum.READY_FOR_SIGNING);
    this.updateStatus(newStatus, true);
    this._updatedAt = new Date();
  }

  public updateFineDocSignedUrl(newFineDocSignedUrl: URL) {
    if (!this.canBeUpdated) {
      throw new CannotUpdatePaidFineException();
    }

    this._fineDocSignedUrl = newFineDocSignedUrl;

    const newStatus = new FineStatus(FineStatusEnum.READY_FOR_PAYMENT);
    this.updateStatus(newStatus, true);
    this._updatedAt = new Date();
  }

  public toString() {
    return `Fine: \r\n ${this.id.toString()}\r\n 
    ${this.userId.toString()}\r\n
    ${this.issuerId.toString()}\r\n
    ${this.reason.toString()}\r\n
    ${this.amount.toString()}\r\n
    Type: ${this.type}\r\n
    ${this.status.toString()}\r\n
    Fine Doc URL: ${this.fineDocUrl.toString()}\r\n
    Fine Doc Signed URL: ${this.fineDocSignedUrl.toString()}\r\n
    Created At: ${this.createdAt.toISOString()}\r\n
    Updated At: ${this.updatedAt.toISOString()}\r\n`;
  }
}

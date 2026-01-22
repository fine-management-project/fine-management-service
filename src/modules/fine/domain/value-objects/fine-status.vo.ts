import { FineStatusEnum } from '../enums/fine-status.enum';

const FineStatusMapping = Object.values(FineStatusEnum).reduce(
  (acc, status, index) => {
    acc[status] = index;

    return acc;
  },
  {} as Record<FineStatusEnum, number>,
);

export class FineStatus {
  constructor(private readonly _value: FineStatusEnum = FineStatusEnum.NEW) {}

  // Getters
  get value() {
    return this._value;
  }

  get isPaid() {
    return this.value === FineStatusEnum.PAID;
  }

  get isProcessingDocument() {
    return this.value === FineStatusEnum.PROCESSING_DOCUMENT;
  }

  get isProcessingPayment() {
    return this.value === FineStatusEnum.PROCESSING_PAYMENT;
  }

  get isProcessingSigning() {
    return this.value === FineStatusEnum.PROCESSING_SIGNING;
  }

  get isClosed() {
    return this.value === FineStatusEnum.CLOSED;
  }

  get isReadyForPayment() {
    return this.value === FineStatusEnum.READY_FOR_PAYMENT;
  }

  get isNew() {
    return this.value === FineStatusEnum.NEW;
  }

  get isReadyForSigning() {
    return this.value === FineStatusEnum.READY_FOR_SIGNING;
  }

  isEqual(newFineStatus: FineStatus) {
    return this.value === newFineStatus.value;
  }

  canBeUpdated(newValue: FineStatus) {
    if (this.isPaid) return false;

    if (this.isProcessingPayment && newValue.isReadyForPayment) return true;
    if (this.isProcessingDocument && newValue.isNew) return true;
    if (this.isProcessingSigning && newValue.isReadyForSigning) return true;
    if (this.isClosed) return true;
    if (this.isNew && newValue.isClosed) return true;
    if (newValue.isNew) return true;

    const comparison =
      FineStatusMapping[newValue.value] - FineStatusMapping[this._value];

    return comparison >= 0 && comparison < 2;
  }

  toString() {
    return `Fine Status: ${this.value}`;
  }
}

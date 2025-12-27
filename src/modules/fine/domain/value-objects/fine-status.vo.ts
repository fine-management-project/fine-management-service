import { FineStatusEnum } from '../enums/fine-status.enum';

const FineStatusMapping = Object.values(FineStatusEnum).reduce(
  (acc, status, index) => {
    acc[status] = index;

    return acc;
  },
  {} as Record<FineStatusEnum, number>,
);

export class FineStatus {
  constructor(private readonly _value: FineStatusEnum) {}

  // Getters
  get value() {
    return this._value;
  }

  get isPaid() {
    return this.value === FineStatusEnum.PAID;
  }

  canBeUpdated(newValue: FineStatus, override = false) {
    if (this.isPaid) return false;

    const comparison =
      FineStatusMapping[newValue.value] - FineStatusMapping[this._value];

    return override || (comparison >= 0 && comparison < 1);
  }

  toString() {
    return `Fine Status: ${this.value}`;
  }
}

import { EntityId } from '../value-objects/entity-id.vo';

export abstract class BaseDomainEvent<T = unknown> {
  constructor(
    private readonly _eventName: string,
    private readonly _payload: T,
    private readonly _correlationId?: EntityId,
  ) {}

  // Getters
  get eventName() {
    return this._eventName;
  }

  get payload() {
    return this._payload;
  }

  get correlationId() {
    return this._correlationId;
  }

  public isEqual(newEvent: BaseDomainEvent) {
    return (
      newEvent.eventName === this.eventName &&
      this.correlationId === newEvent.correlationId
    );
  }

  public toString() {
    return `Event: ${this.eventName}\r\nCorrelation ID: ${
      this.correlationId
    }\r\nPayload: ${JSON.stringify(this.payload)}\r\n`;
  }
}

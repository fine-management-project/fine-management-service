import { BaseDomainEvent } from './base.domain.event.entity';

export abstract class BaseDomainEntity {
  protected _events: BaseDomainEvent[] = [];

  protected addEvent(newEvent: BaseDomainEvent, override = true) {
    if (override) {
      const foundDuplicateEventIndex = this._events.findIndex((event) =>
        event.isEqual(newEvent),
      );

      if (foundDuplicateEventIndex > -1) {
        this._events[foundDuplicateEventIndex] = newEvent;
      } else {
        this._events.push(newEvent);
      }
    } else {
      this._events.push(newEvent);
    }
  }

  public retrieveEvents() {
    return this._events;
  }
}

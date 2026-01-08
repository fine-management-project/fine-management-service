import { BaseDomainEvent } from './base.domain.event.entity';

export abstract class BaseDomainEntity {
  protected events: BaseDomainEvent[] = [];

  protected addEvent(newEvent: BaseDomainEvent, override = true) {
    if (override) {
      const foundDuplicateEventIndex = this.events.findIndex((event) =>
        event.isEqual(newEvent),
      );

      if (foundDuplicateEventIndex > -1) {
        this.events[foundDuplicateEventIndex] = newEvent;
      } else {
        this.events.push(newEvent);
      }
    } else {
      this.events.push(newEvent);
    }
  }

  public retrieveEvents() {
    return this.events;
  }
}

import { EventEmitter2 } from '@nestjs/event-emitter';
import { BaseDomainEvent } from '../domain/base.domain.event.entity';
import { Injectable } from '@nestjs/common';

@Injectable()
export class DomainEventEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emitEvents(events: BaseDomainEvent[]) {
    events.map((event) => {
      this.eventEmitter.emit(event.eventName, event);
    });
  }
}

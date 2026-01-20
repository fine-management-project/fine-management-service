import { Global, Module } from '@nestjs/common';
import { EventPollerService } from './event-poller.service';
import { SqsClientModule } from './sqs-client/sqs-client.module';
import { BaseEventHandlerService } from './base.event-handler.service';
import { EVENT_HANDLER_SERVICE } from 'src/common/shared/constants';
import { FinePaymentProcessingEventHandler } from './services/payment-management-service/fine-payment-processing-event.handler';
import { DomainEventEmitterService } from 'src/common/services/domain-event-emitter.service';
import { FinePaymentSuccessEventHandler } from './services/payment-management-service/fine-payment-success-event.handler';
import { FinePaymentFailedEventHandler } from './services/payment-management-service/fine-payment-failed-event.handler';

export const eventHandlers = [
  FinePaymentProcessingEventHandler,
  FinePaymentSuccessEventHandler,
  FinePaymentFailedEventHandler,
];

@Global()
@Module({
  imports: [SqsClientModule.register()],
  providers: [
    ...eventHandlers,
    {
      provide: EVENT_HANDLER_SERVICE,
      useFactory: (...handlers: BaseEventHandlerService[]) => {
        return handlers;
      },
      inject: [...eventHandlers],
    },
    EventPollerService,
    DomainEventEmitterService,
  ],
  exports: [EventPollerService],
})
export class EventPoller {}

import { MessageAttributeValue, SQSClient } from '@aws-sdk/client-sqs';
import { ProducerService, ServiceEventMap } from '../types';
import { Inject } from '@nestjs/common';
import { EVENT_TYPE_ATTRIBUTE, PRODUCER_SERVICE_ATTRIBUTE } from '../constants';
import { ConfigService } from '@nestjs/config';
import { SQS_CLIENT_SERVICE } from 'src/common/shared/constants';
import { DomainEventEmitterService } from 'src/common/services/domain-event-emitter.service';

export abstract class BaseEventHandlerService {
  protected readonly queueUrl: string;
  @Inject(SQS_CLIENT_SERVICE) protected readonly sqsClient: SQSClient;
  @Inject(DomainEventEmitterService)
  protected readonly domainEventEmitterService: DomainEventEmitterService;

  constructor(
    private readonly configService: ConfigService,
    protected readonly serviceName: ProducerService,
    protected readonly eventType: ServiceEventMap[ProducerService],
  ) {
    this.queueUrl = this.configService.get('SQS_QUEUE') ?? '';
  }

  abstract processEvent(eventData?: string): Promise<void>;

  canProcess(attributes: Record<string, MessageAttributeValue>) {
    const producerService = attributes[PRODUCER_SERVICE_ATTRIBUTE].StringValue;
    const eventType = attributes[EVENT_TYPE_ATTRIBUTE].StringValue;

    return producerService === this.serviceName && eventType === this.eventType;
  }
}

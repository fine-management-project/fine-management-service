import {
  DeleteMessageCommand,
  Message,
  ReceiveMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  MAX_NUMBER_OF_MESSAGES_TO_PROCESS,
  VISIBILITY_TIMEOUT,
  WAIT_TIME_SECONDS,
} from './sqs-client/constants';
import { BaseEventHandlerService } from './base.event-handler.service';
import { ILoggerService } from 'src/common/logger/logger.types';
import {
  LOGGER_SERVICE,
  SQS_CLIENT_SERVICE,
  EVENT_HANDLER_SERVICE,
} from 'src/common/shared/constants';

@Injectable()
export class EventPollerService {
  isPolling: boolean;
  pollingPromise: Promise<void> | null = null;
  queueUrl: string;

  constructor(
    @Inject(LOGGER_SERVICE) private readonly loggerService: ILoggerService,
    @Inject(SQS_CLIENT_SERVICE) private readonly sqsClient: SQSClient,
    @Inject(EVENT_HANDLER_SERVICE)
    private readonly eventHandlerServices: BaseEventHandlerService[],
    private readonly configService: ConfigService,
  ) {
    this.queueUrl = this.configService.get('SQS_QUEUE') ?? '';

    setTimeout(() => {
      this.loggerService.setContext(this.constructor.name);
    }, 0);
  }

  onModuleInit() {
    this.loggerService.log({
      message: 'Starting SQS Polling.',
    });

    this.isPolling = true;
    this.pollingPromise = this.startPolling();
  }

  onModuleDestroy() {
    this.loggerService.log({
      message: 'Stopping SQS Polling.',
    });

    this.isPolling = false;
    return this.pollingPromise;
  }

  private async *pollMessages(): AsyncGenerator<Message[]> {
    while (this.isPolling) {
      const receiveCommand = new ReceiveMessageCommand({
        QueueUrl: this.queueUrl,
        MaxNumberOfMessages: MAX_NUMBER_OF_MESSAGES_TO_PROCESS,
        WaitTimeSeconds: WAIT_TIME_SECONDS,
        VisibilityTimeout: VISIBILITY_TIMEOUT,
        MessageAttributeNames: ['All'],
      });

      try {
        const result = await this.sqsClient.send(receiveCommand);

        yield result.Messages ?? [];
      } catch (e) {
        this.loggerService.error({
          message:
            (e as Error).message ??
            'Error while receiving the messages occurred!',
        });
      }
    }
  }

  private async startPolling(): Promise<void> {
    try {
      for await (const messages of this.pollMessages()) {
        if (!this.isPolling) {
          break;
        }

        this.loggerService.log({
          message: `Received messages.\r\n Amount: ${messages.length}.`,
        });

        const messagesPromises: Promise<void>[] = [];

        for (const message of messages) {
          messagesPromises.push(this.processMessage(message));
        }

        await Promise.all(messagesPromises);
      }
    } catch (e) {
      this.loggerService.error({
        message:
          (e as Error).message ?? 'Something went wrong during the polling.',
      });
    }
  }

  private async processMessage(message: Message): Promise<void> {
    this.loggerService.log({
      message: `Working with message! Id: ${message.MessageId}`,
      description: JSON.stringify(message),
    });

    if (message.MessageAttributes) {
      const attributes = message.MessageAttributes;

      const eventHandlerService = this.eventHandlerServices.find((service) =>
        service.canProcess(attributes),
      );

      if (eventHandlerService) {
        await eventHandlerService.processEvent(message.Body);
        await this.deleteMessage(message);
      } else {
        this.loggerService.error({
          message: `Message ${message.MessageId} cannot be processed, a corresponding handler is not implemented!`,
        });
      }
    } else {
      this.loggerService.error({
        message: `Message ${message.MessageId} does not have MessageAttributes, so it cannot be processed!`,
      });
      await this.deleteMessage(message);
    }
  }

  async deleteMessage(message: Message): Promise<void> {
    try {
      const deleteCommand = new DeleteMessageCommand({
        QueueUrl: this.queueUrl,
        ReceiptHandle: message.ReceiptHandle,
      });
      await this.sqsClient.send(deleteCommand);

      this.loggerService.log({
        message: `The message - ${message.MessageId} - was successfully deleted!`,
        description: JSON.stringify(message),
      });
    } catch (e) {
      this.loggerService.error({
        message: `Message Id - ${message.MessageId}`,
        description:
          (e as Error).message ?? 'Error while deleting the message!',
      });
    }
  }
}

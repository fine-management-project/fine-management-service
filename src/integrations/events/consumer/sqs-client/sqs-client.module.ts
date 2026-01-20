import { Module, DynamicModule } from '@nestjs/common';
import { SQSClient } from '@aws-sdk/client-sqs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SQS_CLIENT_SERVICE } from 'src/common/shared/constants';

@Module({})
export class SqsClientModule {
  static register(): DynamicModule {
    return {
      module: SqsClientModule,
      imports: [ConfigModule],
      providers: [
        {
          provide: SQS_CLIENT_SERVICE,
          useFactory: (configService: ConfigService): SQSClient => {
            return new SQSClient({
              region: configService.get('AWS_REGION')!,
              endpoint: configService.get('SQS_QUEUE'),
              credentials: {
                accessKeyId: configService.get('AWS_ACCESS_KEY_ID')!,
                secretAccessKey: configService.get('AWS_SECRET_ACCESS_KEY')!,
              },
            });
          },
          inject: [ConfigService],
        },
      ],
      exports: [SQS_CLIENT_SERVICE],
    };
  }
}

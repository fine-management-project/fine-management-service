import { Module } from '@nestjs/common';
import { DocumentSignService } from './document-sign.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        baseURL: configService.get<string>('OPENSING_SEVER_URL'),
        headers: {
          'X-Parse-Application-Id':
            configService.get<string>('OPENSIGN_APP_ID'),
          'X-Parse-Master-Key': configService.get<string>(
            'OPENSIGN_MASTER_KEY',
          ),
        },
      }),
    }),
  ],
  providers: [DocumentSignService],
  exports: [DocumentSignService],
})
export class DocumentSignModule {}

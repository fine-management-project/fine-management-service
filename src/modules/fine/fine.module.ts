import { Module } from '@nestjs/common';
import { FineController } from './controllers/fine.controller';
import { AdminFineController } from './controllers/admin-fine.controller';
import { AdminFineService } from './services/admin-fine.service';
import { FineRepository } from './repositories/fine.repository';
import { UserAccessService } from 'src/common/services/user-access.service';
import { FineService } from './services/fine.service';
import { CommonController } from './controllers/common.controller';
import { DomainEventEmitterService } from 'src/common/services/domain-event-emitter.service';
import { FineEventProcessorService } from './services/fine-event-processor.service';
import { S3Module } from 'src/integrations/s3/s3.module';
import { DocumentProcessorModule } from 'src/integrations/document-processor/document-processor.module';
import { DocumentSignModule } from 'src/integrations/document-sign/document-sign.module';
import { FineSignService } from './services/fine-sign.service';
import { SignWebhooksController } from './controllers/sign-webhooks.controller';

@Module({
  imports: [S3Module, DocumentProcessorModule, DocumentSignModule],
  providers: [
    AdminFineService,
    FineService,
    FineRepository,
    FineSignService,
    UserAccessService,
    DomainEventEmitterService,
    FineEventProcessorService,
  ],
  controllers: [
    FineController,
    AdminFineController,
    CommonController,
    SignWebhooksController,
  ],
})
export class FineModule {}

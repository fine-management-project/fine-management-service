import { Module } from '@nestjs/common';
import { FineController } from './controllers/fine.controller';
import { PrismaModule } from 'src/integrations/prisma/prisma.module';
import { AdminFineController } from './controllers/admin-fine.controller';
import { AdminFineService } from './services/admin-fine.service';
import { FineRepository } from './repositories/fine.repository';
import { UserAccessService } from 'src/common/services/user-access.service';
import { FineService } from './services/fine.service';
import { CommonController } from './controllers/common.controller';
import { DomainEventEmitterService } from 'src/common/services/domain-event-emitter.service';
import { FineEventProcessorService } from './services/fine-event-processor.service';
import { S3Module } from 'src/integrations/s3/s3.module';
import { DocumentProcessorService } from './services/document/document-processor.service';
import { FinePaymentEventProcessorService } from './services/fine-payment-event-processor.service';

@Module({
  imports: [PrismaModule, S3Module],
  providers: [
    AdminFineService,
    FineService,
    FineRepository,
    UserAccessService,
    DomainEventEmitterService,
    DocumentProcessorService,
    FineEventProcessorService,
    FinePaymentEventProcessorService,
    S3Module,
  ],
  controllers: [FineController, AdminFineController, CommonController],
})
export class FineModule {}

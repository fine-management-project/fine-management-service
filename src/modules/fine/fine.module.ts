import { Module } from '@nestjs/common';
import { FineController } from './controllers/fine.controller';
import { PrismaModule } from 'src/integrations/prisma/prisma.module';
import { AdminFineController } from './controllers/admin-fine.controller';
import { AdminFineService } from './services/admin-fine.service';
import { FineRepository } from './repositories/fine.repository';
import { UserAccessService } from 'src/common/services/user-access.service';
import { FineService } from './services/fine.service';
import { CommonController } from './controllers/common.controller';

@Module({
  imports: [PrismaModule],
  providers: [AdminFineService, FineService, FineRepository, UserAccessService],
  controllers: [FineController, AdminFineController, CommonController],
})
export class FineModule {}

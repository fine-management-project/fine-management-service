import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from './common/logger/logger.module';
import { FineModule } from './modules/fine/fine.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './common/strategies/jwt.strategy';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './integrations/prisma/prisma.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot({}),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    LoggerModule,
    FineModule,
    PrismaModule,
  ],
  controllers: [],
  providers: [JwtStrategy],
})
export class AppModule {}

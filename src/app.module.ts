import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from './common/logger/logger.module';
import { FineModule } from './modules/fine/fine.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './common/strategies/jwt.strategy';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EventPoller } from './integrations/events/consumer/event-poller.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot({}),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    LoggerModule,
    FineModule,
    EventPoller,
  ],
  controllers: [],
  providers: [JwtStrategy],
})
export class AppModule {}

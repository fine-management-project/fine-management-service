import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { SecretKey } from '../decorators/secret-key.decorator';
import * as crypto from 'crypto';

@Injectable()
export class CorrectSignature implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const secretKey = this.reflector.get(SecretKey, context.getClass());
    if (!secretKey) return false;

    const secret = this.configService.get<string | undefined>(secretKey);
    if (!secret) return false;

    return this.verifySignature(
      req.rawBody,
      req.headers['x-signature'],
      secret,
    );
  }

  verifySignature(
    rawBody: Uint8Array,
    signature: string,
    secret: string,
  ): boolean {
    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(rawBody).digest('hex');

    const actualSignature = Buffer.from(signature, 'hex');
    const expectedSignature = Buffer.from(digest, 'hex');

    if (actualSignature.length !== expectedSignature.length) {
      return false;
    }

    return crypto.timingSafeEqual(
      new Uint8Array(actualSignature),
      new Uint8Array(expectedSignature),
    );
  }
}

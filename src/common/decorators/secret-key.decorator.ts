import { Reflector } from '@nestjs/core';

export const SecretKey = Reflector.createDecorator<string>();

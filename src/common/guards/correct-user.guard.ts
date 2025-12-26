import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { DefaultUserRoleOptions } from '../user-roles/user-roles.enum';

@Injectable()
export class CorrectUserGuard implements CanActivate {
  constructor() {}

  canActivate(context: ExecutionContext): boolean {
    const request: Request = context.switchToHttp().getRequest();

    if (!request['user']) return false;

    return (
      request['user']['user/id'] === request.params.id ||
      !!request['user']['user/roles']?.find(
        ({ name }) =>
          (name as DefaultUserRoleOptions) === DefaultUserRoleOptions.Admin,
      )
    );
  }
}

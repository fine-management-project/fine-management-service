import { Injectable } from '@nestjs/common';
import { UserId } from 'src/modules/fine/domain/value-objects/user-id.vo';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { DefaultUserRoleOptions } from '../user-roles/user-roles.enum';
import { AuthUser } from '../types/express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserAccessService {
  constructor(private readonly configService: ConfigService) {}

  canUserProcessFine(fine: FineEntity, user?: AuthUser): boolean {
    if (!user) return false;

    if (user.gty === 'client-credentials') {
      return true;
    }

    return (
      fine.userId.isEqual(new UserId(user['user/id'] ?? '')) ||
      !!user['user/roles']?.find(
        ({ name }) => name === DefaultUserRoleOptions.Admin,
      )
    );
  }
}

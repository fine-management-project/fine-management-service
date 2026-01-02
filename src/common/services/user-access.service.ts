import { Injectable } from '@nestjs/common';
import { UserId } from 'src/modules/fine/domain/value-objects/user-id.vo';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { DefaultUserRoleOptions } from '../user-roles/user-roles.enum';
import { Role } from '../types/role';

@Injectable()
export class UserAccessService {
  canUserProcessFine(
    fine: FineEntity,
    userId: UserId,
    userRoles: Role[],
  ): boolean {
    return (
      fine.userId.isEqual(userId) ||
      !!userRoles.find(({ name }) => name === DefaultUserRoleOptions.Admin)
    );
  }
}

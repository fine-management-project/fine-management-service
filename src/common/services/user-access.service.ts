import { Injectable } from '@nestjs/common';
import { UserId } from 'src/modules/fine/domain/value-objects/user-id.vo';
import { Fine as FineEntity } from 'src/modules/fine/domain/entities/fine.entity';
import { DefaultUserRoleOptions } from '../user-roles/user-roles.enum';
import { Role } from '../types/role';
import { ForbiddenToProcessForUserException } from '../exceptions/services/user-access.service.exceptions';

@Injectable()
export class UserAccessService {
  validateCanUserProcessFine(
    fine: FineEntity,
    userId: UserId,
    userRoles?: Role[],
    canAdminProcess = true,
  ): void {
    const canBeProcessedByUser = fine.userId.isEqual(userId);

    const canBeProcessedByAdmin = canAdminProcess
      ? !!userRoles?.find(({ name }) => name === DefaultUserRoleOptions.Admin)
      : true;

    if (!canBeProcessedByUser || !canBeProcessedByAdmin)
      throw new ForbiddenToProcessForUserException();
  }
}

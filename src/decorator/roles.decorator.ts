import { SetMetadata } from '@nestjs/common';
import { userTypes } from '../enum/userType.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: [userTypes, ...userTypes[]]) =>
  SetMetadata(ROLES_KEY, roles);
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { userTypes } from 'src/enum/userType.enum';
import { ROLES_KEY } from 'src/decorator/roles.decorator';


@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<userTypes[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    // console.log("requiredRoles",requiredRoles)
    if (!requiredRoles) return true;
    const user = context.switchToHttp().getRequest().user;
    // console.log({ user });
    const hasRequiredRole = requiredRoles.some(
      (role) => user.userType === userTypes.both || user.userType === role,
    );
    // console.log("hasRequiredRole",hasRequiredRole)
    return hasRequiredRole;
  }
}

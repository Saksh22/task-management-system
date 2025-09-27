import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, PermissionType } from '@task-management-system/data';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<PermissionType[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!requiredPermissions) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    const userWithPermissions = await this.userRepository.findOne({
      where: { id: user.id },
      relations: ['role', 'role.permissions'],
    });

    if (!userWithPermissions) {
      throw new ForbiddenException('User not found');
    }

    // Debug logging - check role and permissions
    console.log('User ID:', user.id);
    console.log('User Role:', userWithPermissions.role.name);
    console.log('Role ID:', userWithPermissions.role.id);
    console.log('Role permissions count:', userWithPermissions.role.permissions?.length || 0);
    console.log('Role permissions:', userWithPermissions.role.permissions);

    const userPermissions = userWithPermissions.role.permissions?.map(
      (permission) => permission.name
    ) || [];

    console.log('User Permissions:', userPermissions);
    console.log('Required Permissions:', requiredPermissions);

    const hasPermission = requiredPermissions.some((permission) =>
      userPermissions.includes(permission)
    );

    if (!hasPermission) {
      console.log('Permission check failed. User permissions:', userPermissions, 'Required:', requiredPermissions);
      throw new ForbiddenException(
        `Access denied. Required permissions: ${requiredPermissions.join(', ')}`
      );
    }

    return true;
  }
}
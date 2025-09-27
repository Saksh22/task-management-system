import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog, User, Organization, Task } from '@task-management-system/data';
import { AuditService } from './services/audit.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { OrganizationGuard } from './guards/organization.guard';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, User, Organization, Task])],
  providers: [AuditService, JwtAuthGuard, RolesGuard, PermissionsGuard, OrganizationGuard],
  exports: [AuditService, JwtAuthGuard, RolesGuard, PermissionsGuard, OrganizationGuard],
})
export class AuthLibModule {}

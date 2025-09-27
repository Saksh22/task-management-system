import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuditFilterDto, AuditLogResponse, RoleType } from '@task-management-system/data';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  CurrentUser,
  AuditService,
} from '@task-management-system/auth';
import type { RequestUser } from '@task-management-system/data';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleType.OWNER, RoleType.ADMIN)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  async getLogs(
    @Query() filters: AuditFilterDto,
    @CurrentUser() user: RequestUser,
  ): Promise<AuditLogResponse[]> {
    const logs = await this.auditService.getAccessibleLogs(user, filters);
    
    return logs.map(log => ({
      id: log.id,
      action: log.action,
      resource: log.resource,
      resourceId: log.resourceId,
      details: log.details,
      createdAt: log.createdAt,
      user: {
        id: log.user.id,
        firstName: log.user.firstName,
        lastName: log.user.lastName,
        email: log.user.email,
      },
    }));
  }
}

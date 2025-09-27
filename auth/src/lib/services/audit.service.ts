import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction, RequestUser } from '@task-management-system/data';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async logAction(
    user: RequestUser,
    action: AuditAction,
    resource: string,
    resourceId?: number,
    details?: string
  ): Promise<void> {
    const auditLog = this.auditLogRepository.create({
      action,
      resource,
      resourceId,
      details,
      userId: user.id,
      organizationId: user.organizationId,
    });

    await this.auditLogRepository.save(auditLog);
    
    // Also log to console for development
    console.log(`[AUDIT] ${user.email} ${action} ${resource}${resourceId ? `:${resourceId}` : ''} - ${details || 'No details'}`);
  }

  async getAccessibleLogs(
    user: RequestUser,
    filters?: {
      action?: AuditAction;
      resource?: string;
      startDate?: Date | string;
      endDate?: Date | string;
    }
  ) {
    const query = this.auditLogRepository
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.user', 'user')
      .where('audit.organizationId = :orgId', { orgId: user.organizationId });

    if (user.organizationLevel === 1) {
      // Top-level org can see subsidiary logs too
      query.orWhere('audit.organizationId IN (SELECT id FROM organizations WHERE parentId = :orgId)', { orgId: user.organizationId });
    }

    if (filters?.action) {
      query.andWhere('audit.action = :action', { action: filters.action });
    }

    if (filters?.resource) {
      query.andWhere('audit.resource = :resource', { resource: filters.resource });
    }

    if (filters?.startDate) {
      query.andWhere('audit.createdAt >= :startDate', { startDate: filters.startDate });
    }

    if (filters?.endDate) {
      query.andWhere('audit.createdAt <= :endDate', { endDate: filters.endDate });
    }

    return query
      .orderBy('audit.createdAt', 'DESC')
      .limit(100)
      .getMany();
  }
}

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization, Task } from '@task-management-system/data';

@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const taskId = request.params.id;

    if (!taskId) {
      return true; // No specific resource to check
    }

    const task = await this.taskRepository.findOne({
      where: { id: parseInt(taskId) },
      relations: ['organization'],
    });

    if (!task) {
      throw new ForbiddenException('Task not found');
    }

    // Check if user can access this task based on organization hierarchy
    const canAccess = await this.checkOrganizationAccess(
      user.organizationId,
      task.organizationId
    );

    if (!canAccess) {
      throw new ForbiddenException('Access denied to this organization resource');
    }

    return true;
  }

  private async checkOrganizationAccess(
    userOrgId: number,
    resourceOrgId: number
  ): Promise<boolean> {
    if (userOrgId === resourceOrgId) {
      return true;
    }

    // Check if user's org is parent of resource org
    const resourceOrg = await this.organizationRepository.findOne({
      where: { id: resourceOrgId },
      relations: ['parent'],
    });

    return resourceOrg?.parentId === userOrgId;
  }
}
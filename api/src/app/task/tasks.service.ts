import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { 
  Task, 
  CreateTaskDto, 
  UpdateTaskDto, 
  TaskFilterDto, 
  TaskResponse,
  RequestUser,
  AuditAction 
} from '@task-management-system/data';
import { AuditService } from '@task-management-system/auth';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    private auditService: AuditService,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: RequestUser): Promise<TaskResponse> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      userId: user.id,
      organizationId: user.organizationId,
    });

    const savedTask = await this.taskRepository.save(task);

    // Log the creation
    await this.auditService.logAction(
      user,
      AuditAction.CREATE,
      'task',
      savedTask.id,
      `Created task: ${savedTask.title}`
    );

    return this.findOne(savedTask.id, user);
  }

  async findAll(filters: TaskFilterDto, user: RequestUser): Promise<TaskResponse[]> {
    const query = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .where('task.organizationId = :orgId', { orgId: user.organizationId });

    // If user's org is top-level, they can see subsidiary tasks too
    if (user.organizationLevel === 1) {
      query.orWhere('task.organizationId IN (SELECT id FROM organizations WHERE parentId = :orgId)', 
        { orgId: user.organizationId });
    }

    if (filters.status) {
      query.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters.category) {
      query.andWhere('task.category = :category', { category: filters.category });
    }

    if (filters.search) {
      query.andWhere(
        '(task.title LIKE :search OR task.description LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    query.orderBy(`task.${filters.sortBy}`, filters.sortOrder);

    const tasks = await query.getMany();

    return tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      category: task.category,
      sortOrder: task.sortOrder,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      user: {
        id: task.user.id,
        firstName: task.user.firstName,
        lastName: task.user.lastName,
        email: task.user.email,
      },
    }));
  }

  async findOne(id: number, user: RequestUser): Promise<TaskResponse> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user can access this task
    if (!this.canAccessTask(task, user)) {
      throw new ForbiddenException('Access denied to this task');
    }

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      category: task.category,
      sortOrder: task.sortOrder,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      user: {
        id: task.user.id,
        firstName: task.user.firstName,
        lastName: task.user.lastName,
        email: task.user.email,
      },
    };
  }

  async update(id: number, updateTaskDto: UpdateTaskDto, user: RequestUser): Promise<TaskResponse> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (!this.canAccessTask(task, user)) {
      throw new ForbiddenException('Access denied to this task');
    }

    await this.taskRepository.update(id, updateTaskDto);

    // Log the update
    await this.auditService.logAction(
      user,
      AuditAction.UPDATE,
      'task',
      id,
      `Updated task: ${Object.keys(updateTaskDto).join(', ')}`
    );

    return this.findOne(id, user);
  }

  async remove(id: number, user: RequestUser): Promise<void> {
    const task = await this.taskRepository.findOne({ where: { id } });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (!this.canAccessTask(task, user)) {
      throw new ForbiddenException('Access denied to this task');
    }

    await this.taskRepository.delete(id);

    // Log the deletion
    await this.auditService.logAction(
      user,
      AuditAction.DELETE,
      'task',
      id,
      `Deleted task: ${task.title}`
    );
  }

  private canAccessTask(task: Task, user: RequestUser): boolean {
    // Same organization
    if (task.organizationId === user.organizationId) {
      return true;
    }

    // User's org is parent of task's org (only for top-level orgs)
    if (user.organizationLevel === 1) {
      // This would need a more complex query to check parent-child relationship
      // For now, simplified logic
      return true;
    }

    return false;
  }
}

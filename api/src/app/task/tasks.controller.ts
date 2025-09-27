import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { 
  CreateTaskDto, 
  UpdateTaskDto, 
  TaskFilterDto, 
  TaskResponse,
  RoleType,
  PermissionType
} from '@task-management-system/data';
import {
  JwtAuthGuard,
  CurrentUser,
  RolesGuard,
  PermissionsGuard,
  Roles,
  Permissions,
} from '@task-management-system/auth';
import type { RequestUser } from '@task-management-system/data';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(RoleType.OWNER, RoleType.ADMIN)
  @Permissions(PermissionType.CREATE_TASK)
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TaskResponse> {
    return this.tasksService.create(createTaskDto, user);
  }

  @Get()
  @Roles(RoleType.OWNER, RoleType.ADMIN, RoleType.VIEWER)
  @Permissions(PermissionType.READ_TASK)
  async findAll(
    @Query() filters: TaskFilterDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TaskResponse[]> {
    return this.tasksService.findAll(filters, user);
  }

  @Get(':id')
  @Roles(RoleType.OWNER, RoleType.ADMIN, RoleType.VIEWER)
  @Permissions(PermissionType.READ_TASK)
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<TaskResponse> {
    return this.tasksService.findOne(+id, user);
  }

  @Put(':id')
  @Roles(RoleType.OWNER, RoleType.ADMIN)
  @Permissions(PermissionType.UPDATE_TASK)
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: RequestUser,
  ): Promise<TaskResponse> {
    return this.tasksService.update(+id, updateTaskDto, user);
  }

  @Delete(':id')
  @Roles(RoleType.OWNER, RoleType.ADMIN)
  @Permissions(PermissionType.DELETE_TASK)
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<void> {
    return this.tasksService.remove(+id, user);
  }
}

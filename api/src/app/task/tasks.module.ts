import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task, User, Organization, AuditLog } from '@task-management-system/data';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { AuthLibModule } from '@task-management-system/auth';

@Module({
  imports: [TypeOrmModule.forFeature([Task, User, Organization, AuditLog]), AuthLibModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
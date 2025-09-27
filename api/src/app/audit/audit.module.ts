import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog, User } from '@task-management-system/data';
import { AuditController } from './audit.controller';
import { AuthLibModule } from '@task-management-system/auth';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, User]), AuthLibModule],
  controllers: [AuditController],
})
export class AuditModule {}
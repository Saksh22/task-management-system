import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { 
  User, 
  Organization, 
  Role, 
  Permission, 
  Task, 
  AuditLog 
} from '@task-management-system/data';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './task/tasks.module';
import { UsersModule } from './users/users.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_DATABASE || 'task_management.db',
      entities: [User, Organization, Role, Permission, Task, AuditLog],
      synchronize: true, // Only for development
      logging: process.env.NODE_ENV === 'development',
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'fallback-secret',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
    }),
    AuthModule,
    TasksModule,
    UsersModule,
    AuditModule,
  ],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User, Organization, Role, Permission } from '@task-management-system/data';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthLibModule } from '@task-management-system/auth';

@Module({
  imports: [TypeOrmModule.forFeature([User, Organization, Role, Permission]), AuthLibModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
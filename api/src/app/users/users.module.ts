import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User, Organization, Role } from '@task-management-system/data';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Organization, Role])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
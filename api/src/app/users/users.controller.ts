import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UserResponse, RoleType } from '@task-management-system/data';
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  CurrentUser,
} from '@task-management-system/auth';
import type { RequestUser } from '@task-management-system/data';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleType.OWNER, RoleType.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(@CurrentUser() user: RequestUser): Promise<UserResponse[]> {
    return this.usersService.findAll(user);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<UserResponse> {
    return this.usersService.findOne(+id, user);
  }
}

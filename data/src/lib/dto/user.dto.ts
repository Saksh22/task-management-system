import { IsEmail, IsString, IsNotEmpty, IsNumber, IsEnum } from 'class-validator';
import { RoleType } from '../entities/role.entity';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsNumber()
  organizationId!: number;

  @IsEnum(RoleType)
  role: RoleType = RoleType.VIEWER;
}

export interface UserResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: {
    id: number;
    name: RoleType;
  };
  organization: {
    id: number;
    name: string;
    level: number;
  };
  createdAt: Date;
}

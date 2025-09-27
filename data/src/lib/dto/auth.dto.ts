import { IsEmail, IsString, MinLength, IsNotEmpty, IsEnum, IsOptional, IsNumber } from 'class-validator';
import { RoleType } from '../entities/role.entity';

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  @IsNotEmpty()
  firstName!: string;

  @IsString()
  @IsNotEmpty()
  lastName!: string;

  @IsString()
  @IsNotEmpty()
  organizationName!: string;

  @IsOptional()
  @IsNumber()
  organizationId?: number;

  @IsEnum(RoleType)
  role!: RoleType;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    organization: {
      id: number;
      name: string;
      level: number;
    };
  };
}

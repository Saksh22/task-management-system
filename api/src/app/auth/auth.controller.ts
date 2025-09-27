import { Controller, Post, Body, ValidationPipe, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, AuthResponse } from '@task-management-system/data';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(
    @Body(ValidationPipe) loginDto: LoginDto
  ): Promise<AuthResponse> {
    return this.authService.login(loginDto);
  }

  @Post('register')
  async register(
    @Body(ValidationPipe) registerDto: RegisterDto
  ): Promise<AuthResponse> {
    return this.authService.register(registerDto);
  }

  @Get('fix-permissions')
  async fixPermissions(): Promise<{ message: string }> {
    await this.authService.ensurePermissionsAreAssigned();
    return { message: 'Permissions have been verified and updated' };
  }
}

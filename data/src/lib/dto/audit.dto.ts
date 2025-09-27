import { IsOptional, IsDateString, IsEnum } from 'class-validator';
import { AuditAction } from '../entities/audit-log.entity';

export class AuditFilterDto {
  @IsEnum(AuditAction)
  @IsOptional()
  action?: AuditAction;

  @IsOptional()
  resource?: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}

export interface AuditLogResponse {
  id: number;
  action: AuditAction;
  resource: string;
  resourceId?: number;
  details?: string;
  createdAt: Date;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}




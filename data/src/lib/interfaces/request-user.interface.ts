import { RoleType } from '../entities/role.entity';

export interface RequestUser {
  id: number;
  email: string;
  role: RoleType;
  organizationId: number;
  organizationLevel: number;
}
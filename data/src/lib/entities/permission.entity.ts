import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from './role.entity';

export enum PermissionType {
  CREATE_TASK = 'create:task',
  READ_TASK = 'read:task',
  UPDATE_TASK = 'update:task',
  DELETE_TASK = 'delete:task',
  READ_AUDIT_LOG = 'read:audit-log',
  MANAGE_USERS = 'manage:users',
  MANAGE_ORGANIZATION = 'manage:organization',
}

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({
    type: 'simple-enum',
    enum: PermissionType,
    unique: true,
  })
  name!: PermissionType;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description?: string | null;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles!: Role[];

  // Optional timestamps (SQLite-friendly):
  @CreateDateColumn({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @UpdateDateColumn({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt!: Date;
}

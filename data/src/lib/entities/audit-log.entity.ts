import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
}

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Index()
  @Column({
    type: 'simple-enum',
    enum: AuditAction,
  })
  action!: AuditAction;

  @Index()
  @Column({ type: 'varchar', length: 100 })
  resource!: string; // e.g. 'task', 'user', 'auth'

  @Column({ type: 'int', nullable: true })
  resourceId?: number | null;

  @Column({ type: 'text', nullable: true })
  details?: string | null;

  @Index()
  @Column({ type: 'int' })
  userId!: number;

  @Index()
  @Column({ type: 'int' })
  organizationId!: number;

  // SQLite-friendly datetime
  @Index()
  @CreateDateColumn({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt!: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.auditLogs, {
    onDelete: 'SET NULL', // or 'CASCADE' if you prefer
    nullable: true,       // if you allow logs to persist after user deletion
  })
  @JoinColumn({ name: 'userId' })
  user!: User | null;

  @ManyToOne(() => Organization, (org) => org.tasks, {
    // consider a dedicated relation array on Organization, e.g., org.auditLogs
    onDelete: 'CASCADE', // logs tied to org are removed if org is removed (your choice)
  })
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;
}

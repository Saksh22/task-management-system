import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  Index,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { Organization } from './organization.entity';
import { Role } from './role.entity';
import { Task } from './task.entity';
import { AuditLog } from './audit-log.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 320, unique: true }) // RFC max
  email!: string;

  // Never select password by default; hash before save
  @Column({ type: 'varchar', length: 255, select: false })
  password!: string;

  @Column({ type: 'varchar', length: 100 })
  firstName!: string;

  @Column({ type: 'varchar', length: 100 })
  lastName!: string;

  @Index()
  @Column({ type: 'int' })
  organizationId!: number;

  @ManyToOne(() => Organization, (organization) => organization.users, {
    onDelete: 'CASCADE', // or 'RESTRICT' if you don't want users deleted with org
  })
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;

  @Index()
  @Column({ type: 'int' })
  roleId!: number;

  @ManyToOne(() => Role, (role) => role.users, {
    onDelete: 'RESTRICT', // keep users from losing role accidentally
  })
  @JoinColumn({ name: 'roleId' })
  role!: Role;

  @OneToMany(() => Task, (task) => task.user)
  tasks!: Task[];

  @OneToMany(() => AuditLog, (auditLog) => auditLog.user)
  auditLogs!: AuditLog[];

  // SQLite-friendly timestamps
  @CreateDateColumn({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @UpdateDateColumn({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt!: Date;

  // --- Auth helpers ---
  @BeforeInsert()
  @BeforeUpdate()
  async hashPasswordIfNeeded() {
    // When using 'select: false', you may not always get password loaded.
    // Hash only if value is present and not already hashed.
    if (typeof this.password === 'string' && this.password && !this.password.startsWith('$2')) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  async comparePassword(plain: string): Promise<boolean> {
    // make sure to query with { select: ['id','password', ...] } when you need to compare
    return bcrypt.compare(plain, this.password);
  }
}

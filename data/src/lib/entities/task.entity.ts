import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  DONE = 'done',
}

export enum TaskCategory {
  WORK = 'Work',
  PERSONAL = 'Personal',
  URGENT = 'Urgent',
  LOW_PRIORITY = 'Low Priority',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'varchar', length: 255 })   // ← explicit
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'simple-enum', enum: TaskStatus, default: TaskStatus.TODO })
  status!: TaskStatus;

  @Column({ type: 'simple-enum', enum: TaskCategory, default: TaskCategory.WORK })
  category!: TaskCategory;

  @Column({ type: 'int', default: 0 })        // ← explicit
  sortOrder!: number;

  @Column({ type: 'int' })                    // ← explicit
  userId!: number;

  @Column({ type: 'int' })                    // ← explicit
  organizationId!: number;

@CreateDateColumn({
  type: 'datetime',
  default: () => "CURRENT_TIMESTAMP",
})
createdAt!: Date;

@UpdateDateColumn({
  type: 'datetime',
  default: () => "CURRENT_TIMESTAMP",
  onUpdate: "CURRENT_TIMESTAMP",
})
updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.tasks)
  @JoinColumn({ name: 'userId' })
  user!: User;

  @ManyToOne(() => Organization, (organization) => organization.tasks)
  @JoinColumn({ name: 'organizationId' })
  organization!: Organization;
}

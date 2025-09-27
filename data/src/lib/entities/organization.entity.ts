import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Index()
  @Column({ type: 'int', nullable: true })
  parentId?: number | null;

  @Column({ type: 'int', default: 1 })
  level!: number; // 1 = top level, 2 = subsidiary

  // --- relations ---

  @OneToMany(() => User, (user) => user.organization)
  users!: User[];

  @OneToMany(() => Task, (task) => task.organization)
  tasks!: Task[];

  @ManyToOne(() => Organization, (organization) => organization.children, {
    nullable: true,
    onDelete: 'SET NULL', // keep children when parent is removed
  })
  @JoinColumn({ name: 'parentId' }) // use the FK column explicitly
  parent?: Organization | null;

  @OneToMany(() => Organization, (organization) => organization.parent)
  children!: Organization[];

  // --- timestamps (SQLite-friendly) ---

  @CreateDateColumn({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt!: Date;

  @UpdateDateColumn({
    type: 'datetime',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt!: Date;
}

import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { 
  User, 
  Organization, 
  Role, 
  Permission, 
  Task,
  RoleType, 
  PermissionType,
  TaskStatus,
  TaskCategory 
} from '@task-management-system/data';

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'development') {
      await this.seedDatabase();
    }
  }

  private async seedDatabase() {
    // Check if already seeded
    const userCount = await this.userRepository.count();
    if (userCount > 0) return;

    console.log('🌱 Seeding database...');

    // Create permissions
    const permissions = await this.createPermissions();
    
    // Create roles with permissions
    const roles = await this.createRoles(permissions);
    
    // Create organizations
    const organizations = await this.createOrganizations();
    
    // Create users
    const users = await this.createUsers(organizations, roles);
    
    // Create sample tasks
    await this.createSampleTasks(users, organizations);

    console.log('✅ Database seeded successfully!');
  }

  private async createPermissions() {
    const permissionData = [
      { name: PermissionType.CREATE_TASK, description: 'Create new tasks' },
      { name: PermissionType.READ_TASK, description: 'View tasks' },
      { name: PermissionType.UPDATE_TASK, description: 'Update existing tasks' },
      { name: PermissionType.DELETE_TASK, description: 'Delete tasks' },
      { name: PermissionType.READ_AUDIT_LOG, description: 'View audit logs' },
      { name: PermissionType.MANAGE_USERS, description: 'Manage organization users' },
      { name: PermissionType.MANAGE_ORGANIZATION, description: 'Manage organization settings' },
    ];

    const permissions = [];
    for (const data of permissionData) {
      const permission = this.permissionRepository.create(data);
      permissions.push(await this.permissionRepository.save(permission));
    }

    return permissions;
  }

  private async createRoles(permissions: Permission[]) {
    const ownerRole = this.roleRepository.create({
      name: RoleType.OWNER,
      description: 'Full access to organization',
      permissions: permissions, // All permissions
    });

    const adminRole = this.roleRepository.create({
      name: RoleType.ADMIN,
      description: 'Manage tasks and users',
      permissions: permissions.filter(p => 
        p.name !== PermissionType.MANAGE_ORGANIZATION
      ),
    });

    const viewerRole = this.roleRepository.create({
      name: RoleType.VIEWER,
      description: 'View tasks only',
      permissions: permissions.filter(p => 
        p.name === PermissionType.READ_TASK
      ),
    });

    return {
      owner: await this.roleRepository.save(ownerRole),
      admin: await this.roleRepository.save(adminRole),
      viewer: await this.roleRepository.save(viewerRole),
    };
  }

  private async createOrganizations() {
    const mainOrg = this.organizationRepository.create({
      name: 'Acme Corporation',
      level: 1,
    });
    const savedMainOrg = await this.organizationRepository.save(mainOrg);

    const subOrg = this.organizationRepository.create({
      name: 'Acme Subsidiary',
      parentId: savedMainOrg.id,
      level: 2,
    });
    const savedSubOrg = await this.organizationRepository.save(subOrg);

    return {
      main: savedMainOrg,
      subsidiary: savedSubOrg,
    };
  }

  private async createUsers(
    organizations: { main: Organization; subsidiary: Organization },
    roles: { owner: Role; admin: Role; viewer: Role }
  ) {
    const users = [
      {
        email: 'owner@acme.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Owner',
        organizationId: organizations.main.id,
        roleId: roles.owner.id,
      },
      {
        email: 'admin@acme.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Admin',
        organizationId: organizations.main.id,
        roleId: roles.admin.id,
      },
      {
        email: 'viewer@acme.com',
        password: 'password123',
        firstName: 'Bob',
        lastName: 'Viewer',
        organizationId: organizations.subsidiary.id,
        roleId: roles.viewer.id,
      },
    ];

    const createdUsers = [];
    for (const userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
      });
      createdUsers.push(await this.userRepository.save(user));
    }

    return createdUsers;
  }

  private async createSampleTasks(users: User[], organizations: { main: Organization; subsidiary: Organization }) {
    const tasks = [
      {
        title: 'Setup CI/CD Pipeline',
        description: 'Configure automated deployment pipeline for the project',
        status: TaskStatus.IN_PROGRESS,
        category: TaskCategory.WORK,
        userId: users[0].id,
        organizationId: organizations.main.id,
        sortOrder: 1,
      },
      {
        title: 'Review Security Audit',
        description: 'Review and address security audit findings',
        status: TaskStatus.TODO,
        category: TaskCategory.URGENT,
        userId: users[1].id,
        organizationId: organizations.main.id,
        sortOrder: 2,
      },
      {
        title: 'Update Documentation',
        description: 'Update API documentation with new endpoints',
        status: TaskStatus.DONE,
        category: TaskCategory.WORK,
        userId: users[2].id,
        organizationId: organizations.subsidiary.id,
        sortOrder: 3,
      },
      {
        title: 'Team Meeting Preparation',
        description: 'Prepare agenda and materials for quarterly review',
        status: TaskStatus.TODO,
        category: TaskCategory.PERSONAL,
        userId: users[0].id,
        organizationId: organizations.main.id,
        sortOrder: 4,
      },
    ];

    for (const taskData of tasks) {
      const task = this.taskRepository.create(taskData);
      await this.taskRepository.save(task);
    }
  }
}
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { 
  User, 
  Organization, 
  Role, 
  Permission,
  RoleType, 
  PermissionType,
  LoginDto, 
  RegisterDto, 
  AuthResponse, 
  JwtPayload,
  AuditAction 
} from '@task-management-system/data';
import { AuditService } from '@task-management-system/auth';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    private jwtService: JwtService,
    private auditService: AuditService,
  ) {}

// auth.service.ts
    async login(loginDto: LoginDto): Promise<AuthResponse> {
    const email = loginDto.email.trim().toLowerCase();

    // IMPORTANT: explicitly load the password when it's select:false
    const user = await this.userRepository
    .createQueryBuilder('user')
    .addSelect('user.password')
    .leftJoinAndSelect('user.role', 'role')
    .leftJoinAndSelect('user.organization', 'organization')
    .where('LOWER(user.email) = :email', { email })
    .getOne();

    if (!user || !user.password) {
    throw new UnauthorizedException('Invalid credentials');
    }

    const ok = await bcrypt.compare(loginDto.password, user.password);
    if (!ok) {
    throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = {
    sub: user.id,
    email: user.email,
    role: user.role.name,
    organizationId: user.organizationId,
    organizationLevel: user.organization.level,
    };

    const token = this.jwtService.sign(payload);

    // Don’t let audit failure block login
    try {
    await this.auditService.logAction(
        {
        id: user.id,
        email: user.email,
        role: user.role.name,
        organizationId: user.organizationId,
        organizationLevel: user.organization.level,
        },
        AuditAction.LOGIN,
        'auth'
    );
    } catch (error) {
        console.error('Something went wrong:', error);
    }

    return {
    token,
    user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.name,
        organization: {
        id: user.organization.id,
        name: user.organization.name,
        level: user.organization.level,
        },
    },
    };
    }

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    let savedOrganization;

    // Check if organizationId is provided
    if (registerDto.organizationId) {
      // Join existing organization
      savedOrganization = await this.organizationRepository.findOne({
        where: { id: registerDto.organizationId }
      });

      if (!savedOrganization) {
        throw new ConflictException('Organization not found');
      }

      console.log(`User joining existing organization: ${savedOrganization.name} (ID: ${savedOrganization.id})`);
    } else {
      // Create new organization
      const organization = this.organizationRepository.create({
        name: registerDto.organizationName,
        level: 1,
      });
      savedOrganization = await this.organizationRepository.save(organization);
      console.log(`Created new organization: ${savedOrganization.name} (ID: ${savedOrganization.id})`);
    }

    // Ensure default roles exist
    await this.createDefaultRoles();
    
    // Ensure permissions are properly assigned
    await this.ensurePermissionsAreAssigned();

    // Get the selected role
    const selectedRole = await this.roleRepository.findOne({
      where: { name: registerDto.role },
    });

    if (!selectedRole) {
      throw new ConflictException('Invalid role selected');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Create user with selected role
    const user = this.userRepository.create({
      email: registerDto.email,
      password: hashedPassword,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      organizationId: savedOrganization.id,
      roleId: selectedRole.id,
    });

    const savedUser = await this.userRepository.save(user);

    // Log the registration
    try {
      await this.auditService.logAction(
        {
          id: savedUser.id,
          email: savedUser.email,
          role: selectedRole.name,
          organizationId: savedOrganization.id,
          organizationLevel: savedOrganization.level,
        },
        AuditAction.CREATE,
        'auth',
        savedUser.id,
        `User registered with role: ${selectedRole.name}`
      );
    } catch (error) {
      console.error('Audit logging failed:', error);
    }

    // Return login response
    return this.login({
      email: registerDto.email,
      password: registerDto.password,
    });
  }

  private async createDefaultRoles(): Promise<void> {
    // Check if roles already exist
    const existingRoles = await this.roleRepository.count();
    if (existingRoles > 0) {
      return; // Roles already exist
    }

    // Create permissions first
    const permissions = await this.createPermissions();
    
    // Create roles with proper permissions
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

    await this.roleRepository.save([ownerRole, adminRole, viewerRole]);
    
    // Ensure permissions are properly assigned
    await this.ensurePermissionsAreAssigned();
  }

  private async createPermissions(): Promise<Permission[]> {
    const permissionTypes = [
      PermissionType.CREATE_TASK,
      PermissionType.READ_TASK,
      PermissionType.UPDATE_TASK,
      PermissionType.DELETE_TASK,
      PermissionType.READ_AUDIT_LOG,
      PermissionType.MANAGE_ORGANIZATION,
    ];

    const permissions: Permission[] = [];

    for (const permissionType of permissionTypes) {
      let permission = await this.permissionRepository.findOne({
        where: { name: permissionType }
      });

      if (!permission) {
        console.log(`Creating permission: ${permissionType}`);
        permission = this.permissionRepository.create({
          name: permissionType,
          description: this.getPermissionDescription(permissionType),
        });
        permission = await this.permissionRepository.save(permission);
        console.log(`Created permission: ${permission.name} (ID: ${permission.id})`);
      } else {
        console.log(`Permission already exists: ${permission.name} (ID: ${permission.id})`);
      }
      
      permissions.push(permission);
    }

    console.log(`Total permissions in database: ${permissions.length}`);
    return permissions;
  }

  private getPermissionDescription(permissionType: PermissionType): string {
    const descriptions = {
      [PermissionType.CREATE_TASK]: 'Create new tasks',
      [PermissionType.READ_TASK]: 'View and read tasks',
      [PermissionType.UPDATE_TASK]: 'Edit and update tasks',
      [PermissionType.DELETE_TASK]: 'Delete tasks',
      [PermissionType.READ_AUDIT_LOG]: 'View audit logs',
      [PermissionType.MANAGE_ORGANIZATION]: 'Manage organization settings',
    };
    return descriptions[permissionType] || 'Unknown permission';
  }

  async ensurePermissionsAreAssigned(): Promise<void> {
    // First, ensure permissions exist in the database
    await this.createPermissions();
    
    // Get all roles with their permissions
    const roles = await this.roleRepository.find({
      relations: ['permissions']
    });

    // Get all permissions
    const allPermissions = await this.permissionRepository.find();

    console.log('Available permissions:', allPermissions.map(p => p.name));

    for (const role of roles) {
      console.log(`Processing role: ${role.name} (ID: ${role.id})`);
      console.log(`Current permissions count: ${role.permissions?.length || 0}`);
      
      let requiredPermissions: Permission[] = [];
      
      if (role.name === RoleType.OWNER) {
        // Owner should have ALL permissions
        requiredPermissions = allPermissions;
        console.log(`Owner role should have ${allPermissions.length} permissions`);
      } else if (role.name === RoleType.ADMIN) {
        // Admin should have all permissions except MANAGE_ORGANIZATION
        requiredPermissions = allPermissions.filter(p => 
          p.name !== PermissionType.MANAGE_ORGANIZATION
        );
        console.log(`Admin role should have ${requiredPermissions.length} permissions`);
      } else if (role.name === RoleType.VIEWER) {
        // Viewer should only have READ_TASK
        requiredPermissions = allPermissions.filter(p => 
          p.name === PermissionType.READ_TASK
        );
        console.log(`Viewer role should have ${requiredPermissions.length} permissions`);
      }

      // Always update permissions to ensure they're correct
      const roleId = role.id;
      const permissionIds = requiredPermissions.map(p => p.id);
      
      console.log(`Setting ${permissionIds.length} permissions for role ${role.name}`);
      
      // Clear existing permissions
      await this.roleRepository
        .createQueryBuilder()
        .delete()
        .from('role_permissions')
        .where('role_id = :roleId', { roleId })
        .execute();
      
      // Add new permissions
      if (permissionIds.length > 0) {
        const values = permissionIds.map(permissionId => `(${roleId}, ${permissionId})`).join(', ');
        await this.roleRepository.query(
          `INSERT INTO role_permissions (role_id, permission_id) VALUES ${values}`
        );
      }
      
      console.log(`Updated permissions for role: ${role.name}`);
      console.log(`Permission IDs: ${permissionIds.join(', ')}`);
      
      // Verify the save worked by reloading the role
      const savedRole = await this.roleRepository.findOne({
        where: { id: role.id },
        relations: ['permissions']
      });
      console.log(`Verification - Role ${savedRole?.name} has ${savedRole?.permissions?.length || 0} permissions`);
      console.log(`Verification - Permission names: ${savedRole?.permissions?.map(p => p.name).join(', ') || 'none'}`);
    }
  }
}

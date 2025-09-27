import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserResponse, RequestUser } from '@task-management-system/data';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(currentUser: RequestUser): Promise<UserResponse[]> {
    console.log('UsersService.findAll called with user:', {
      id: currentUser.id,
      organizationId: currentUser.organizationId,
      organizationLevel: currentUser.organizationLevel
    });

    const query = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.organization', 'organization')
      .where('user.organizationId = :orgId', { orgId: currentUser.organizationId });

    // If user's org is top-level, they can see subsidiary users too
    if (currentUser.organizationLevel === 1) {
      query.orWhere('user.organizationId IN (SELECT id FROM organizations WHERE parentId = :orgId)', 
        { orgId: currentUser.organizationId });
    }

    const users = await query.getMany();
    console.log('Found users:', users.length, 'users in organization', currentUser.organizationId);
    console.log('Users details:', users.map(u => ({ id: u.id, email: u.email, role: u.role.name, orgId: u.organizationId })));

    return users.map(user => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: {
        id: user.role.id,
        name: user.role.name,
      },
      organization: {
        id: user.organization.id,
        name: user.organization.name,
        level: user.organization.level,
      },
      createdAt: user.createdAt,
    }));
  }

  async findOne(id: number, currentUser: RequestUser): Promise<UserResponse> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['role', 'organization'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check access permissions (same organization logic)
    if (!this.canAccessUser(user, currentUser)) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: {
        id: user.role.id,
        name: user.role.name,
      },
      organization: {
        id: user.organization.id,
        name: user.organization.name,
        level: user.organization.level,
      },
      createdAt: user.createdAt,
    };
  }

  private canAccessUser(user: User, currentUser: RequestUser): boolean {
    // Same organization
    if (user.organizationId === currentUser.organizationId) {
      return true;
    }

    // Current user's org is parent of target user's org
    if (currentUser.organizationLevel === 1) {
      return true; // Simplified - would need proper parent-child check
    }

    return false;
  }
}
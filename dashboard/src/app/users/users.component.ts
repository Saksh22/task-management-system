/* eslint-disable @angular-eslint/prefer-inject */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Angular Material modules
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

// Services
import { AuthService } from '../core/services/auth.service';
import { UsersService } from '../core/services/users.service';
import { NavbarComponent } from '../auth/navbar/navbar.component';

// Data types
import { UserResponse, RoleType } from '@task-management-system/data';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatTooltipModule,
    NavbarComponent,
  ],
  template: `
    <div class="users-container">
      <app-navbar></app-navbar>
      
      <div class="users-content">
        <div class="users-header">
          <div class="header-content">
            <div class="header-icon">
              <mat-icon>people</mat-icon>
            </div>
            <div class="header-text">
              <h1>User Management</h1>
              <p>Manage users and their roles in your organization</p>
            </div>
          </div>
          <button 
            mat-raised-button 
            color="primary" 
            (click)="openAddUserDialog()"
            class="add-user-button">
            <mat-icon>person_add</mat-icon>
            Add User
          </button>
        </div>

        <div class="users-stats">
          <div class="stat-card">
            <div class="stat-icon owners">
              <mat-icon>admin_panel_settings</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ getUsersByRole('Owner').length }}</div>
              <div class="stat-label">Owners</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon admins">
              <mat-icon>supervisor_account</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ getUsersByRole('Admin').length }}</div>
              <div class="stat-label">Admins</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon viewers">
              <mat-icon>visibility</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ getUsersByRole('Viewer').length }}</div>
              <div class="stat-label">Viewers</div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon total">
              <mat-icon>group</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ users.length }}</div>
              <div class="stat-label">Total Users</div>
            </div>
          </div>
        </div>

        <mat-card class="users-table-card">
          <div class="table-header">
            <h2>All Users</h2>
            <div class="table-actions">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Search users</mat-label>
                <input matInput [(ngModel)]="searchTerm" (input)="filterUsers()" placeholder="Search by name or email">
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>
              <mat-form-field appearance="outline" class="filter-field">
                <mat-label>Filter by role</mat-label>
                <mat-select [(ngModel)]="selectedRole" (selectionChange)="filterUsers()">
                  <mat-option value="">All Roles</mat-option>
                  <mat-option value="Owner">Owner</mat-option>
                  <mat-option value="Admin">Admin</mat-option>
                  <mat-option value="Viewer">Viewer</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <div class="table-container">
            <table mat-table [dataSource]="filteredUsers" class="users-table">
              <!-- Name Column -->
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let user">
                  <div class="user-info">
                    <div class="user-avatar">
                      {{ getInitials(user.firstName, user.lastName) }}
                    </div>
                    <div class="user-details">
                      <div class="user-name">{{ user.firstName }} {{ user.lastName }}</div>
                      <div class="user-email">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Role Column -->
              <ng-container matColumnDef="role">
                <th mat-header-cell *matHeaderCellDef>Role</th>
                <td mat-cell *matCellDef="let user">
                  <mat-chip [class]="'role-chip ' + user.role.name.toLowerCase()">
                    {{ user.role.name }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Organization Column -->
              <ng-container matColumnDef="organization">
                <th mat-header-cell *matHeaderCellDef>Organization</th>
                <td mat-cell *matCellDef="let user">
                  <div class="org-info">
                    <div class="org-name">{{ user.organization.name }}</div>
                    <div class="org-level">Level {{ user.organization.level }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Created Date Column -->
              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef>Created</th>
                <td mat-cell *matCellDef="let user">
                  {{ formatDate(user.createdAt) }}
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let user">
                  <div class="action-buttons">
                    <button 
                      mat-icon-button 
                      matTooltip="Edit User"
                      (click)="editUser(user)"
                      class="edit-button">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button 
                      mat-icon-button 
                      matTooltip="Change Role"
                      (click)="changeUserRole(user)"
                      class="role-button">
                      <mat-icon>admin_panel_settings</mat-icon>
                    </button>
                    <button 
                      *ngIf="user.role.name !== 'Owner'"
                      mat-icon-button 
                      matTooltip="Delete User"
                      (click)="deleteUser(user)"
                      class="delete-button">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>

          <div *ngIf="filteredUsers.length === 0" class="no-users">
            <mat-icon>people_outline</mat-icon>
            <h3>No users found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .users-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    }

    .users-content {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .users-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .header-icon {
      width: 3rem;
      height: 3rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
    }

    .header-icon mat-icon {
      color: white;
      font-size: 1.5rem;
    }

    .header-text h1 {
      font-size: 2rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin: 0;
    }

    .header-text p {
      color: #6b7280;
      margin: 0.5rem 0 0 0;
    }

    .add-user-button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      border-radius: 0.75rem;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
    }

    .users-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 1rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-icon {
      width: 3rem;
      height: 3rem;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-icon.owners {
      background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
    }

    .stat-icon.admins {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
    }

    .stat-icon.viewers {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }

    .stat-icon.total {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stat-icon mat-icon {
      color: white;
      font-size: 1.5rem;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: 700;
      color: #111827;
    }

    .stat-label {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .users-table-card {
      background: white;
      border-radius: 1rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .table-header {
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .table-header h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #111827;
    }

    .table-actions {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .search-field, .filter-field {
      width: 200px;
    }

    .table-container {
      overflow-x: auto;
    }

    .users-table {
      width: 100%;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .user-avatar {
      width: 2.5rem;
      height: 2.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 0.875rem;
    }

    .user-name {
      font-weight: 600;
      color: #111827;
      font-size: 0.875rem;
    }

    .user-email {
      color: #6b7280;
      font-size: 0.75rem;
    }

    .role-chip {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
    }

    .role-chip.owner {
      background: #fef3c7;
      color: #92400e;
    }

    .role-chip.admin {
      background: #dbeafe;
      color: #1e40af;
    }

    .role-chip.viewer {
      background: #d1fae5;
      color: #065f46;
    }

    .org-name {
      font-weight: 500;
      color: #111827;
      font-size: 0.875rem;
    }

    .org-level {
      color: #6b7280;
      font-size: 0.75rem;
    }

    .action-buttons {
      display: flex;
      gap: 0.25rem;
    }

    .edit-button {
      color: #3b82f6;
    }

    .role-button {
      color: #f59e0b;
    }

    .delete-button {
      color: #ef4444;
    }

    .no-users {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }

    .no-users mat-icon {
      font-size: 3rem;
      width: 3rem;
      height: 3rem;
      margin-bottom: 1rem;
    }

    .no-users h3 {
      margin: 0 0 0.5rem 0;
      color: #374151;
    }

    .no-users p {
      margin: 0;
    }

    @media (max-width: 768px) {
      .users-content {
        padding: 1rem;
      }

      .users-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .table-actions {
        flex-direction: column;
        gap: 0.5rem;
      }

      .search-field, .filter-field {
        width: 100%;
      }
    }
  `],
})
export class UsersComponent implements OnInit {
  users: UserResponse[] = [];
  filteredUsers: UserResponse[] = [];
  searchTerm = '';
  selectedRole = '';
  
  displayedColumns: string[] = ['name', 'role', 'organization', 'createdAt', 'actions'];

  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    console.log('Loading users...');
    this.usersService.getAllUsers().subscribe({
      next: (users) => {
        console.log('Users API response:', users);
        this.users = users;
        this.filteredUsers = [...this.users];
        console.log('Loaded users:', users.length, 'users');
        console.log('Users details:', users.map(u => ({ id: u.id, email: u.email, role: u.role.name })));
      },
      error: (error) => {
        console.error('Error loading users:', error);
        console.error('Error details:', error);
        this.snackBar.open('Failed to load users. Please try again.', 'Close', { duration: 5000 });
        // Fallback to empty array
        this.users = [];
        this.filteredUsers = [];
      }
    });
  }

  getUsersByRole(role: string): UserResponse[] {
    return this.users.filter(user => user.role.name === role);
  }

  filterUsers(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchTerm || 
        user.firstName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesRole = !this.selectedRole || user.role.name === this.selectedRole;
      
      return matchesSearch && matchesRole;
    });
  }

  getInitials(firstName: string, lastName: string): string {
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  openAddUserDialog(): void {
    // TODO: Implement add user dialog
    this.snackBar.open('Add user functionality coming soon!', 'Close', { duration: 3000 });
  }

  editUser(user: UserResponse): void {
    // TODO: Implement edit user dialog
    this.snackBar.open(`Edit user ${user.firstName} ${user.lastName} - coming soon!`, 'Close', { duration: 3000 });
  }

  changeUserRole(user: UserResponse): void {
    // TODO: Implement change role dialog
    this.snackBar.open(`Change role for ${user.firstName} ${user.lastName} - coming soon!`, 'Close', { duration: 3000 });
  }

  deleteUser(user: UserResponse): void {
    // TODO: Implement delete user confirmation
    this.snackBar.open(`Delete user ${user.firstName} ${user.lastName} - coming soon!`, 'Close', { duration: 3000 });
  }
}

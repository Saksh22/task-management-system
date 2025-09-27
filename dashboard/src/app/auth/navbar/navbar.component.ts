/* eslint-disable @angular-eslint/prefer-inject */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
  ],
  styles: [`
    .navbar-toolbar {
      background: rgba(255, 255, 255, 0.95) !important;
      backdrop-filter: blur(10px) !important;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2) !important;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1) !important;
      padding: 0 1.5rem !important;
      height: 4rem !important;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .brand-icon {
      width: 2.5rem;
      height: 2.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
    }

    .brand-icon mat-icon {
      color: white;
      font-size: 1.25rem;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-title {
      font-size: 1.25rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      line-height: 1.2;
    }

    .brand-subtitle {
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: -0.125rem;
    }

    .navbar-spacer {
      flex: 1;
    }

    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .nav-button {
      color: #374151 !important;
      font-weight: 500 !important;
      padding: 0.5rem 1rem !important;
      border-radius: 0.5rem !important;
      transition: all 0.2s !important;
      text-transform: none !important;
      font-size: 0.875rem !important;
    }

    .nav-button:hover {
      background-color: rgba(102, 126, 234, 0.1) !important;
      color: #4f46e5 !important;
    }

    .nav-button.active {
      background-color: rgba(102, 126, 234, 0.1) !important;
      color: #4f46e5 !important;
    }

    .user-menu-trigger {
      display: flex !important;
      align-items: center !important;
      gap: 0.75rem !important;
      padding: 0.5rem 1rem !important;
      border-radius: 0.75rem !important;
      transition: all 0.2s !important;
      color: #374151 !important;
      text-transform: none !important;
    }

    .user-menu-trigger:hover {
      background-color: rgba(102, 126, 234, 0.1) !important;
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
      font-size: 0.875rem;
      font-weight: 700;
      box-shadow: 0 0 10px rgba(102, 126, 234, 0.3);
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }

    .user-name {
      font-weight: 600;
      color: #111827;
      font-size: 0.875rem;
      line-height: 1.2;
    }

    .user-role {
      color: #6b7280;
      font-size: 0.75rem;
      line-height: 1.2;
    }

    .user-menu {
      border-radius: 0.75rem !important;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
      background: rgba(255, 255, 255, 0.95) !important;
      backdrop-filter: blur(10px) !important;
      min-width: 18rem !important;
    }

    .user-menu-header {
      opacity: 1 !important;
      padding: 1rem !important;
    }

    .user-menu-content {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .user-menu-profile {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .user-menu-avatar {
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
      box-shadow: 0 0 10px rgba(102, 126, 234, 0.3);
    }

    .user-menu-details {
      flex: 1;
    }

    .user-menu-name {
      font-weight: 600;
      color: #111827;
      font-size: 0.875rem;
      margin-bottom: 0.125rem;
    }

    .user-menu-email {
      color: #6b7280;
      font-size: 0.75rem;
    }

    .user-menu-org {
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 0.5rem;
      border: 1px solid #e5e7eb;
    }

    .org-label {
      font-size: 0.75rem;
      color: #6b7280;
      margin-bottom: 0.25rem;
    }

    .org-info {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .menu-divider {
      margin: 0.5rem 0 !important;
    }

    .logout-button {
      color: #dc2626 !important;
      font-weight: 500 !important;
      transition: all 0.2s !important;
      display: flex !important;
      align-items: center !important;
      gap: 0.5rem !important;
    }

    .logout-button:hover {
      background-color: rgba(220, 38, 38, 0.1) !important;
    }

    .logout-button mat-icon {
      font-size: 1.125rem;
    }

    @media (max-width: 768px) {
      .navbar-toolbar {
        padding: 0 1rem !important;
      }

      .brand-subtitle {
        display: none;
      }

      .user-info {
        display: none;
      }

      .user-menu-trigger {
        padding: 0.5rem !important;
      }
    }
  `],
  template: `
    <mat-toolbar class="navbar-toolbar">
      <div class="navbar-brand">
        <div class="brand-icon">
          <mat-icon>task_alt</mat-icon>
        </div>
        <div class="brand-text">
          <span class="brand-title">TaskFlow</span>
          <div class="brand-subtitle">Management System</div>
        </div>
      </div>

      <div class="navbar-spacer"></div>

      <div *ngIf="currentUser$ | async as user" class="navbar-actions">
        <button
          mat-button
          routerLink="/dashboard"
          routerLinkActive="active"
          class="nav-button">
          Dashboard
        </button>

        <button
          *ngIf="authService.hasRole(['Owner', 'Admin'])"
          mat-button
          routerLink="/audit"
          routerLinkActive="active"
          class="nav-button">
          Audit Log
        </button>

        <button
          *ngIf="authService.hasRole(['Owner'])"
          mat-button
          routerLink="/users"
          routerLinkActive="active"
          class="nav-button">
          Users
        </button>

        <button
          mat-button
          [matMenuTriggerFor]="userMenu"
          class="user-menu-trigger">
          <div class="user-avatar">
            {{ getInitials(user.firstName, user.lastName) }}
          </div>
          <div class="user-info">
            <span class="user-name">{{ user.firstName }} {{ user.lastName }}</span>
            <span class="user-role">{{ user.role }}</span>
          </div>
        </button>

        <mat-menu #userMenu="matMenu" class="user-menu">
          <div mat-menu-item disabled class="user-menu-header">
            <div class="user-menu-content">
              <div class="user-menu-profile">
                <div class="user-menu-avatar">
                  {{ getInitials(user.firstName, user.lastName) }}
                </div>
                <div class="user-menu-details">
                  <div class="user-menu-name">{{ user.firstName }} {{ user.lastName }}</div>
                  <div class="user-menu-email">{{ user.email }}</div>
                </div>
              </div>
              <div class="user-menu-org">
                <div class="org-label">Role & Organization</div>
                <div class="org-info">{{ user.role }} - {{ user.organization.name }}</div>
              </div>
            </div>
          </div>
          <mat-divider class="menu-divider"></mat-divider>
          <button mat-menu-item (click)="logout()" class="logout-button">
            <mat-icon>logout</mat-icon>
            <span>Logout</span>
          </button>
        </mat-menu>
      </div>
    </mat-toolbar>
  `,
})
export class NavbarComponent {
  currentUser$;

  constructor(public authService: AuthService) {
    this.currentUser$ = this.authService.currentUser$;
  }

  getInitials(firstName: string, lastName: string): string {
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
  }
}

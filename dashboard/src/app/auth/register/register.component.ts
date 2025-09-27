/* eslint-disable @angular-eslint/prefer-inject */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';

// Material modules used in the template
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    // Angular
    CommonModule,
    ReactiveFormsModule,
    RouterLink,

    // Material
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
    MatSelectModule,
  ],
  template: `
    <div class="register-container">
      <div class="register-wrapper">
        <!-- Header -->
        <div class="register-header">
          <div class="register-icon">
            <mat-icon>person_add</mat-icon>
          </div>
          <h2 class="register-title">
            Create Your Account
          </h2>
          <p class="register-subtitle">Join TaskFlow and start managing your tasks efficiently</p>
        </div>

        <!-- Registration Form -->
        <mat-card class="register-card">
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="register-form">
            <div class="name-fields">
              <mat-form-field appearance="outline" class="name-field">
                <mat-label>First Name</mat-label>
                <input matInput formControlName="firstName" required placeholder="Enter your first name" />
                <mat-error *ngIf="registerForm.get('firstName')?.hasError('required')">
                  First name is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="name-field">
                <mat-label>Last Name</mat-label>
                <input matInput formControlName="lastName" required placeholder="Enter your last name" />
                <mat-error *ngIf="registerForm.get('lastName')?.hasError('required')">
                  Last name is required
                </mat-error>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" formControlName="email" required placeholder="Enter your email" />
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
                Email is required
              </mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
                Please enter a valid email
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Organization Name</mat-label>
              <input matInput formControlName="organizationName" required placeholder="Enter your organization" />
              <mat-error *ngIf="registerForm.get('organizationName')?.hasError('required')">
                Organization name is required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Organization ID (Optional)</mat-label>
              <input matInput type="number" formControlName="organizationId" placeholder="Enter organization ID to join existing organization" />
              <mat-hint>Leave empty to create a new organization</mat-hint>
              <mat-error *ngIf="registerForm.get('organizationId')?.hasError('pattern')">
                Please enter a valid organization ID
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Role</mat-label>
              <mat-select formControlName="role" required>
                <mat-option *ngFor="let role of availableRoles" [value]="role.value">
                  <div class="role-option">
                    <div class="role-info">
                      <span class="role-name">{{ role.name }}</span>
                      <span class="role-description">{{ role.description }}</span>
                    </div>
                    <div class="role-badge" [class]="role.badgeClass">
                      {{ role.badge }}
                    </div>
                  </div>
                </mat-option>
              </mat-select>
              <mat-error *ngIf="registerForm.get('role')?.hasError('required')">
                Role selection is required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput type="password" formControlName="password" required placeholder="Create a password" />
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">
                Password is required
              </mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">
                Password must be at least 6 characters
              </mat-error>
            </mat-form-field>

            <button
              mat-raised-button
              color="primary"
              type="submit"
              class="register-button"
              [disabled]="registerForm.invalid || loading">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <span *ngIf="!loading">Create Account</span>
              <span *ngIf="loading">Creating Account...</span>
            </button>
          </form>

          <div class="register-footer">
            <div>
              <span class="divider-text">Already have an account?</span>
            </div>
            <a routerLink="/login" class="login-link">
              Sign in here
            </a>
          </div>
        </mat-card>

        <!-- Footer -->
        <div class="copyright">
          <p>© 2024 TaskFlow. All rights reserved.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
    }

    .register-wrapper {
      max-width: 32rem;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .register-header {
      text-align: center;
    }

    .register-icon {
      width: 4rem;
      height: 4rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
    }

    .register-icon mat-icon {
      color: white;
      font-size: 1.875rem;
    }

    .register-title {
      font-size: 1.875rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.5rem;
    }

    .register-subtitle {
      color: #6b7280;
      font-size: 1rem;
    }

    .register-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
    }

    .register-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .name-fields {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .name-field {
      width: 100%;
    }

    .full-width {
      width: 100%;
    }

    .register-button {
      width: 100%;
      height: 48px;
      font-size: 1.125rem;
      font-weight: 600;
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .register-button:hover {
      box-shadow: 0 0 40px rgba(102, 126, 234, 0.4);
      transform: scale(1.02);
    }

    .register-button:disabled {
      opacity: 0.6;
      transform: none;
    }

    .register-footer {
      margin-top: 2rem;
      text-align: center;
    }

    .divider-text {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .login-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: #4f46e5;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
      margin-top: 0.5rem;
    }

    .login-link:hover {
      color: #3730a3;
    }

    .copyright {
      text-align: center;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .mat-mdc-form-field {
      font-size: 1rem;
    }

    .mat-mdc-form-field .mat-mdc-text-field-wrapper {
      border-radius: 8px;
      padding: 6px 16px !important;
    }

    /* More specific selectors for input padding */
    .mat-mdc-form-field .mat-mdc-text-field-wrapper .mat-mdc-form-field-input-control {
      padding-left: 16px !important;
      padding-right: 16px !important;
    }

    .mat-mdc-form-field input.mat-mdc-input-element {
      padding-left: 16px !important;
      padding-right: 16px !important;
    }

    .mat-mdc-form-field textarea.mat-mdc-input-element {
      padding-left: 16px !important;
      padding-right: 16px !important;
    }

    .mat-mdc-form-field .mat-mdc-form-field-focus-overlay {
      background-color: rgba(102, 126, 234, 0.1);
    }

    .mat-mdc-form-field input {
      padding: 8px 0 !important;
    }

    .mat-mdc-form-field .mat-mdc-input-element {
      padding: 8px 0 !important;
    }

    .role-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 0.5rem 0;
    }

    .role-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .role-name {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.875rem;
    }

    .role-description {
      color: #6b7280;
      font-size: 0.75rem;
      line-height: 1.4;
    }

    .role-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .role-badge.owner {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #92400e;
      border: 1px solid #fde68a;
    }

    .role-badge.admin {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
    }

    .role-badge.viewer {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      border: 1px solid #e5e7eb;
    }

    .mat-mdc-select-panel {
      background-color: white !important;
      border: 1px solid #e5e7eb !important;
      border-radius: 8px !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
    }

    .mat-mdc-option {
      background-color: white !important;
      color: #1f2937 !important;
    }

    .mat-mdc-option:hover {
      background-color: #f3f4f6 !important;
    }

    .mat-mdc-option.mdc-list-item--selected {
      background-color: #e0e7ff !important;
      color: #3730a3 !important;
    }

    .mat-mdc-option {
      padding: 0.75rem 1rem;
    }

    .mat-mdc-option:hover {
      background-color: rgba(102, 126, 234, 0.1);
    }

    .mat-mdc-option.mdc-list-item--selected {
      background-color: rgba(102, 126, 234, 0.1);
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 640px) {
      .name-fields {
        grid-template-columns: 1fr;
      }
      
      .register-wrapper {
        max-width: 100%;
      }
    }
  `],
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;

  availableRoles = [
    {
      value: 'Owner',
      name: 'Owner',
      description: 'Full system access, can manage organization and all users',
      badge: 'OWNER',
      badgeClass: 'owner'
    },
    {
      value: 'Admin',
      name: 'Administrator',
      description: 'Manage tasks and users within the organization',
      badge: 'ADMIN',
      badgeClass: 'admin'
    },
    {
      value: 'Viewer',
      name: 'Viewer',
      description: 'Read-only access to tasks and basic system features',
      badge: 'VIEWER',
      badgeClass: 'viewer'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      organizationName: ['', Validators.required],
      organizationId: [null], // Optional field
      role: ['Viewer', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.loading = true;
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
          this.snackBar.open('Account created successfully!', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.loading = false;
          this.snackBar.open(
            error?.error?.message || 'Registration failed',
            'Close',
            { duration: 5000 }
          );
        },
      });
    }
  }
}

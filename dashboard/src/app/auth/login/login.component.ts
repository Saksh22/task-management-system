/* eslint-disable @angular-eslint/prefer-inject */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Angular Material modules used in the template
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
     // Angular
    CommonModule,
    ReactiveFormsModule,
    RouterLink,

    // Material used in the template
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  template: `
    <div class="login-container">
      <div class="login-wrapper">
        <!-- Header -->
        <div class="login-header">
          <div class="login-icon">
            <mat-icon>task_alt</mat-icon>
          </div>
          <h2 class="login-title">
            Welcome Back
          </h2>
          <p class="login-subtitle">Sign in to your TaskFlow account</p>
        </div>

        <!-- Login Form -->
        <mat-card class="login-card">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email Address</mat-label>
              <input matInput type="email" formControlName="email" required placeholder="Enter your email">
              <mat-error *ngIf="loginForm.get('email')?.hasError('required')">
                Email is required
              </mat-error>
              <mat-error *ngIf="loginForm.get('email')?.hasError('email')">
                Please enter a valid email
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput type="password" formControlName="password" required placeholder="Enter your password">
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
                Password is required
              </mat-error>
            </mat-form-field>

            <button 
              mat-raised-button 
              color="primary" 
              type="submit" 
              class="login-button"
              [disabled]="loginForm.invalid || loading">
              <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
              <span *ngIf="!loading">Sign In</span>
              <span *ngIf="loading">Signing In...</span>
            </button>
          </form>

          <div class="login-footer">
            <div>
              <span class="divider-text">New to TaskFlow?</span>
            </div>
            <a routerLink="/register" class="register-link">
              Create your account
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
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 1rem;
    }

    .login-wrapper {
      max-width: 28rem;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .login-header {
      text-align: center;
    }

    .login-icon {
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

    .login-icon mat-icon {
      color: white;
      font-size: 1.875rem;
    }

    .login-title {
      font-size: 1.875rem;
      font-weight: 700;
      color: white;
      margin-bottom: 0.5rem;
    }

    .login-subtitle {
      color: white;
      font-size: 1rem;
    }

    .login-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .full-width {
      width: 100%;
    }

    .login-button {
      width: 100%;
      height: 48px;
      font-size: 1.125rem;
      font-weight: 600;
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .login-button:hover {
      box-shadow: 0 0 40px rgba(102, 126, 234, 0.4);
      transform: scale(1.02);
    }

    .login-button:disabled {
      opacity: 0.6;
      transform: none;
    }

    .login-footer {
      margin-top: 2rem;
      text-align: center;
    }

    .divider {
      position: relative;
      margin-bottom: 1rem;
    }

    .divider::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      height: 1px;
      background-color: #e5e7eb;
    }

    .divider-text {
      background: white;
      padding: 0 1rem;
      color: #6b7280;
      font-size: 0.875rem;
    }

    .register-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: #4f46e5;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .register-link:hover {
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
  `],
})

export class LoginComponent {
  loginForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
          this.snackBar.open('Welcome back!', 'Close', { duration: 3000 });
        },
        error: (error) => {
          this.loading = false;
          this.snackBar.open(
            error.error?.message || 'Login failed',
            'Close',
            { duration: 5000 }
          );
        },
      });
    }
}
}
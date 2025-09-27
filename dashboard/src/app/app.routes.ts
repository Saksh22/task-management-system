// src/app/app.routes.ts
import { Routes } from '@angular/router';

// You can eagerly reference standalone components…
import { DashboardComponent } from './dashboard/dashboard.component';
import { AuditLogComponent } from './audit/audit-log.component';
import { UsersComponent } from './users/users.component';

// …or lazy-load them. I'll show both patterns below.
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Lazy-load for auth pages (nice for initial bundle):
  { path: 'login', loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent) },

  // Eager references for heavier app pages (fine too)
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'audit',
    component: AuditLogComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { requiredRoles: ['Owner', 'Admin'] },
  },
  {
    path: 'users',
    component: UsersComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { requiredRoles: ['Owner'] },
  },

  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];

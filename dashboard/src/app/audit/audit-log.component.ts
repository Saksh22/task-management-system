/* eslint-disable @angular-eslint/prefer-inject */
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';

import { NavbarComponent } from '../auth/navbar/navbar.component';
import { AuditLogResponse, AuditAction } from '@task-management-system/data';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    // Material
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTableModule,
    MatPaginatorModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatMenuModule,

    // App
    NavbarComponent,
  ],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <app-navbar></app-navbar>

      <div class="container mx-auto px-4 py-8">
        <!-- Header Section -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-4xl font-bold text-white">
                Audit Log
              </h1>
              <p class="text-white mt-2 text-lg">Track all system activities and changes with detailed insights</p>
            </div>
            <div class="flex items-center gap-3">
              <button 
                mat-raised-button 
                color="primary" 
                (click)="loadAuditLogs()"
                [disabled]="loading"
                class="refresh-button">
                <mat-icon *ngIf="!loading">refresh</mat-icon>
                <mat-spinner *ngIf="loading" diameter="20"></mat-spinner>
                Refresh
              </button>
              <button 
                mat-icon-button 
                [matMenuTriggerFor]="exportMenu"
                matTooltip="Export Options"
                class="export-button">
                <mat-icon>download</mat-icon>
              </button>
              <mat-menu #exportMenu="matMenu">
                <button mat-menu-item (click)="exportToCSV()">
                  <mat-icon>file_download</mat-icon>
                  Export CSV
                </button>
                <button mat-menu-item (click)="exportToPDF()">
                  <mat-icon>picture_as_pdf</mat-icon>
                  Export PDF
                </button>
              </mat-menu>
            </div>
          </div>
        </div>

        <!-- Statistics Cards -->
        <mat-card class="stats-card">
          <mat-card-header class="stats-header">
            <mat-card-title class="stats-title">Audit Overview</mat-card-title>
            <mat-card-subtitle class="stats-subtitle">Quick insights into system activities and security</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="stats-grid">
              <div class="stat-card total-logs">
                <div class="stat-number">{{ totalLogs }}</div>
                <div class="stat-label">Total Logs</div>
              </div>
              <div class="stat-card active-users">
                <div class="stat-number">{{ activeUsers }}</div>
                <div class="stat-label">Active Users</div>
              </div>
              <div class="stat-card security-events">
                <div class="stat-number">{{ securityEvents }}</div>
                <div class="stat-label">Security Events</div>
              </div>
              <div class="stat-card critical-events">
                <div class="stat-number">{{ criticalEvents }}</div>
                <div class="stat-label">Critical Events</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        

        <!-- Audit Log Table -->
        <mat-card class="audit-table-card">
          <mat-card-header>
            <mat-card-title class="flex items-center justify-between">
              <span class="flex items-center gap-2">
                <mat-icon>list_alt</mat-icon>
                Audit Logs
                <mat-chip *ngIf="dataSource.data.length > 0" class="ml-2">
                  {{ dataSource.data.length }} entries
                </mat-chip>
              </span>
            </mat-card-title>
          </mat-card-header>
          <mat-card-content class="p-0">
            <div class="overflow-x-auto">
              <table mat-table [dataSource]="dataSource" class="w-full audit-table">

                <!-- Timestamp Column -->
                <ng-container matColumnDef="timestamp">
                  <th mat-header-cell *matHeaderCellDef class="audit-header">
                    <div class="flex items-center gap-2">
                      <mat-icon>schedule</mat-icon>
                      Timestamp
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let log" class="audit-cell">
                    <div class="timestamp-cell">
                      <div class="text-sm font-medium">{{ formatDateTime(log.createdAt) }}</div>
                      <div class="text-xs text-gray-500">{{ getRelativeTime(log.createdAt) }}</div>
                    </div>
                  </td>
                </ng-container>

                <!-- User Column -->
                <ng-container matColumnDef="user">
                  <th mat-header-cell *matHeaderCellDef class="audit-header">
                    <div class="flex items-center gap-2">
                      <mat-icon>person</mat-icon>
                      User
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let log" class="audit-cell">
                    <div class="user-cell">
                      <div class="user-avatar">
                        {{ getInitials(log.user.firstName, log.user.lastName) }}
                      </div>
                      <div class="user-info">
                        <div class="font-medium">{{ log.user.firstName }} {{ log.user.lastName }}</div>
                        <div class="text-xs text-gray-500">{{ log.user.email }}</div>
                      </div>
                    </div>
                  </td>
                </ng-container>

                <!-- Action Column -->
                <ng-container matColumnDef="action">
                  <th mat-header-cell *matHeaderCellDef class="audit-header">
                    <div class="flex items-center gap-2">
                      <mat-icon>flash_on</mat-icon>
                      Action
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let log" class="audit-cell">
                    <mat-chip [class]="getActionChipClass(log.action)" class="action-chip">
                      <mat-icon class="mr-1">{{ getActionIcon(log.action) }}</mat-icon>
                      {{ log.action }}
                    </mat-chip>
                  </td>
                </ng-container>

                <!-- Resource Column -->
                <ng-container matColumnDef="resource">
                  <th mat-header-cell *matHeaderCellDef class="audit-header">
                    <div class="flex items-center gap-2">
                      <mat-icon>category</mat-icon>
                      Resource
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let log" class="audit-cell">
                    <div class="resource-cell">
                      <div class="flex items-center gap-2">
                        <mat-icon class="text-gray-400">{{ getResourceIcon(log.resource) }}</mat-icon>
                        <span class="capitalize font-medium">{{ log.resource }}</span>
                        <span *ngIf="log.resourceId" class="text-gray-500 text-sm">#{{ log.resourceId }}</span>
                      </div>
                    </div>
                  </td>
                </ng-container>

                <!-- Details Column -->
                <ng-container matColumnDef="details">
                  <th mat-header-cell *matHeaderCellDef class="audit-header">
                    <div class="flex items-center gap-2">
                      <mat-icon>info</mat-icon>
                      Details
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let log" class="audit-cell">
                    <div class="details-cell" [matTooltip]="log.details || 'No details available'">
                      <span class="text-sm text-gray-700">
                        {{ log.details || 'No details' }}
                      </span>
                    </div>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns" class="audit-header-row"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="audit-row hover:bg-blue-50 transition-colors"></tr>
              </table>
            </div>

            <!-- Empty State -->
            <div *ngIf="dataSource.data.length === 0 && !loading" class="text-center py-16">
              <div class="flex flex-col items-center">
                <div class="p-6 bg-gray-100 rounded-full mb-4">
                  <mat-icon class="text-6xl text-gray-400">history</mat-icon>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-2">No audit logs found</h3>
                <p class="text-gray-500 mb-6 max-w-md">Try adjusting your filters or check back later for new activity.</p>
                <button mat-raised-button color="primary" (click)="clearFilters()">
                  <mat-icon>clear</mat-icon>
                  Clear Filters
                </button>
              </div>
            </div>

            <!-- Loading State -->
            <div *ngIf="loading" class="text-center py-16">
              <mat-spinner diameter="50"></mat-spinner>
              <p class="mt-4 text-gray-600">Loading audit logs...</p>
            </div>

            <!-- Paginator -->
            <mat-paginator
              *ngIf="dataSource.data.length > 0"
              [pageSizeOptions]="[10, 25, 50, 100]"
              [pageSize]="25"
              showFirstLastButtons
              class="audit-paginator">
            </mat-paginator>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    /* Force white color for header text */
    h1 {
      color: white !important;
    }
    
    p {
      color: white !important;
    }

    .stats-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      margin-bottom: 2rem;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
      animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .stats-header {
      padding-bottom: 1rem;
    }

    .stats-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1f2937;
    }

    .stats-subtitle {
      color: #6b7280;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    @media (min-width: 1024px) {
      .stats-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 1.5rem;
      }
    }

    .stat-card {
      text-align: center;
      padding: 1rem 1.5rem;
      border-radius: 0.75rem;
      border: 1px solid;
    }

    @media (min-width: 1024px) {
      .stat-card {
        padding: 1.5rem;
      }
    }

    .total-logs {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      border-color: #c7d2fe;
    }

    .active-users {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      border-color: #a7f3d0;
    }

    .security-events {
      background: linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%);
      border-color: #fae8ff;
    }

    .critical-events {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-color: #fde68a;
    }

    .stat-number {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    @media (min-width: 1024px) {
      .stat-number {
        font-size: 1.875rem;
        margin-bottom: 0.5rem;
      }
    }

    .total-logs .stat-number {
      color: #4f46e5;
    }

    .active-users .stat-number {
      color: #059669;
    }

    .security-events .stat-number {
      color: #7c3aed;
    }

    .critical-events .stat-number {
      color: #d97706;
    }

    .stat-label {
      font-size: 0.75rem;
      font-weight: 500;
    }

    @media (min-width: 1024px) {
      .stat-label {
        font-size: 0.875rem;
      }
    }

    .total-logs .stat-label {
      color: #3730a3;
    }

    .active-users .stat-label {
      color: #047857;
    }

    .security-events .stat-label {
      color: #6b21a8;
    }

    .critical-events .stat-label {
      color: #92400e;
    }

    .filter-card {
      border-radius: 12px !important;
      box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.1) !important;
    }

    .audit-table-card {
      border-radius: 12px !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
    }

    .audit-table {
      border-collapse: separate;
      border-spacing: 0;
    }

    .audit-header {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      font-weight: 600;
      color: #475569;
      padding: 16px 12px;
      border-bottom: 2px solid #e2e8f0;
    }

    .audit-header-row {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    }

    .audit-cell {
      padding: 16px 12px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: top;
    }

    .audit-row {
      transition: all 0.2s ease;
    }

    .audit-row:hover {
      background-color: #f8fafc !important;
    }

    .timestamp-cell {
      min-width: 140px;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 200px;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 14px;
      flex-shrink: 0;
    }

    .user-info {
      min-width: 0;
    }

    .action-chip {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      border: 1px solid;
    }

    .resource-cell {
      min-width: 120px;
    }

    .details-cell {
      max-width: 300px;
      word-wrap: break-word;
    }

    .refresh-button {
      border-radius: 8px !important;
      font-weight: 600;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .refresh-button:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .export-button {
      border-radius: 8px !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .export-button:hover {
      background-color: rgba(59, 130, 246, 0.1);
      transform: scale(1.05);
    }

    .audit-paginator {
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
    }

    .mat-mdc-form-field {
      font-size: 14px;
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
      background-color: rgba(59, 130, 246, 0.1);
    }

    .mat-mdc-form-field input {
      padding: 8px 0 !important;
    }

    .mat-mdc-form-field .mat-mdc-input-element {
      padding: 8px 0 !important;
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
      padding: 12px 16px;
    }

    .mat-mdc-option:hover {
      background-color: rgba(59, 130, 246, 0.1);
    }

    .mat-mdc-option.mdc-list-item--selected {
      background-color: rgba(59, 130, 246, 0.1);
    }

    @media (max-width: 768px) {
      .stat-card {
        margin-bottom: 1rem;
      }
      
      .audit-table {
        font-size: 12px;
      }
      
      .audit-cell {
        padding: 8px 6px;
      }
      
      .user-cell {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }
      
      .user-avatar {
        width: 32px;
        height: 32px;
        font-size: 12px;
      }
    }
  `],
})
export class AuditLogComponent implements OnInit, AfterViewInit {
  displayedColumns = ['timestamp', 'user', 'action', 'resource', 'details'];
  
  filterForm: FormGroup;
  actions = Object.values(AuditAction);
  dataSource = new MatTableDataSource<AuditLogResponse>([]);
  loading = false;

  // Statistics
  totalLogs = 0;
  activeUsers = 0;
  securityEvents = 0;
  criticalEvents = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.fb.group({
      action: [''],
      resource: [''],
      search: [''],
      dateRange: ['']
    });
  }

  ngOnInit(): void {
    this.loadAuditLogs();
    this.setupFormSubscriptions();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  setupFormSubscriptions(): void {
    this.filterForm.valueChanges.subscribe(() => {
      this.loadAuditLogs();
    });
  }

  loadAuditLogs(): void {
    this.loading = true;
    const formValue = this.filterForm.value;
    const filters: string[] = [];
    
    if (formValue.action) filters.push(`action=${encodeURIComponent(formValue.action)}`);
    if (formValue.resource) filters.push(`resource=${encodeURIComponent(formValue.resource)}`);
    if (formValue.search) filters.push(`search=${encodeURIComponent(formValue.search)}`);
    
    const params = filters.length ? `?${filters.join('&')}` : '';

    this.http
      .get<AuditLogResponse[]>(`http://localhost:3000/api/audit/logs${params}`)
      .subscribe({
        next: (logs) => {
          this.dataSource.data = logs ?? [];
          this.calculateStatistics();
          this.loading = false;
          if (this.paginator) this.dataSource.paginator = this.paginator;
        },
        error: (error) => {
          console.error('Error loading audit logs:', error);
          this.dataSource.data = [];
          this.loading = false;
          this.snackBar.open('Failed to load audit logs', 'Close', { duration: 3000 });
        },
      });
  }

  calculateStatistics(): void {
    const logs = this.dataSource.data;
    this.totalLogs = logs.length;
    
    // Calculate unique active users
    const uniqueUsers = new Set(logs.map(log => log.user.id));
    this.activeUsers = uniqueUsers.size;
    
    // Calculate security events (LOGIN, LOGOUT)
    this.securityEvents = logs.filter(log => 
      log.action === 'LOGIN' || log.action === 'LOGOUT'
    ).length;
    
    // Calculate critical events (DELETE actions)
    this.criticalEvents = logs.filter(log => 
      log.action === 'DELETE'
    ).length;
  }

  formatDateTime(date: Date | string): string {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getRelativeTime(date: Date | string): string {
    const now = new Date();
    const logDate = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - logDate.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  }

  getInitials(firstName: string, lastName: string): string {
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  getActionChipClass(action: AuditAction): string {
    const base = 'text-xs font-medium ';
    switch (action) {
      case 'CREATE': return base + 'bg-green-100 text-green-800 border-green-200';
      case 'UPDATE': return base + 'bg-blue-100 text-blue-800 border-blue-200';
      case 'DELETE': return base + 'bg-red-100 text-red-800 border-red-200';
      case 'LOGIN':  return base + 'bg-purple-100 text-purple-800 border-purple-200';
      case 'LOGOUT': return base + 'bg-gray-100 text-gray-800 border-gray-200';
      default:       return base + 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  getActionIcon(action: AuditAction): string {
    switch (action) {
      case 'CREATE': return 'add_circle';
      case 'UPDATE': return 'edit';
      case 'DELETE': return 'delete';
      case 'LOGIN': return 'login';
      case 'LOGOUT': return 'logout';
      default: return 'help';
    }
  }

  getResourceIcon(resource: string): string {
    switch (resource.toLowerCase()) {
      case 'task': return 'assignment';
      case 'user': return 'person';
      case 'auth': return 'security';
      default: return 'category';
    }
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.loadAuditLogs();
  }

  exportToCSV(): void {
    const logs = this.dataSource.data;
    const headers = ['Timestamp', 'User', 'Action', 'Resource', 'Details'];
    const csvContent = [
      headers.join(','),
      ...logs.map(log => [
        this.formatDateTime(log.createdAt),
        `${log.user.firstName} ${log.user.lastName}`,
        log.action,
        log.resource,
        `"${log.details || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
    
    this.snackBar.open('CSV exported successfully', 'Close', { duration: 3000 });
  }

  exportToPDF(): void {
    this.snackBar.open('PDF export feature coming soon', 'Close', { duration: 3000 });
  }
}

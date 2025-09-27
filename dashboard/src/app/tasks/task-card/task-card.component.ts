import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TaskResponse } from '@task-management-system/data';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <mat-card class="task-card" [class]="getCardClass()">
      <mat-card-header class="task-header">
        <div class="header-content">
          <div class="title-section">
            <mat-card-title class="task-title">
              {{ task.title }}
            </mat-card-title>
            <mat-card-subtitle class="task-category">
              <span class="category-badge" [class]="getCategoryClass()">
                {{ task.category }}
              </span>
            </mat-card-subtitle>
          </div>
          <div class="status-indicator">
            <div class="status-dot" [class]="getStatusDotClass()"></div>
          </div>
        </div>
      </mat-card-header>

      <mat-card-content class="task-content">
        <p class="task-description">{{ task.description }}</p>

        <div class="task-footer">
          <div class="user-info">
            <div class="user-avatar">
              {{ getInitials(task.user.firstName, task.user.lastName) }}
            </div>
            <span class="user-name">{{ task.user.firstName }} {{ task.user.lastName }}</span>
          </div>
          <span class="task-date">{{ formatDate(task.updatedAt) }}</span>
        </div>
      </mat-card-content>

      <mat-card-actions class="task-actions" *ngIf="canEdit">
        <div class="action-buttons">
          <button 
            mat-icon-button 
            (click)="onEdit($event)" 
            class="edit-button" 
            aria-label="Edit task"
            title="Edit task">
            <mat-icon>edit</mat-icon>
          </button>
          <button 
            mat-icon-button 
            (click)="onDelete($event)" 
            class="delete-button" 
            aria-label="Delete task"
            title="Delete task">
            <mat-icon>delete</mat-icon>
          </button>
        </div>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .task-card { 
      margin-bottom: 0; 
      border-radius: 12px !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
      background: rgba(255, 255, 255, 0.9) !important;
      backdrop-filter: blur(10px) !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: pointer;
    }

    .task-card:hover {
      box-shadow: 0 8px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      transform: translateY(-2px) scale(1.02);
    }

    .task-header {
      padding-bottom: 1rem;
    }

    .header-content {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }

    .title-section {
      flex: 1;
      min-width: 0;
    }

    .task-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #111827;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: color 0.2s;
    }

    .task-card:hover .task-title {
      color: #4f46e5;
    }

    .task-category {
      margin-top: 0.5rem;
    }

    .category-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .task-content {
      padding: 1rem 0;
    }

    .task-description {
      font-size: 0.875rem;
      color: #374151;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin-bottom: 1rem;
    }

    .task-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .user-avatar {
      width: 2rem;
      height: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 0.875rem;
      font-weight: 700;
    }

    .user-name {
      font-weight: 500;
      color: #111827;
    }

    .task-date {
      color: #9ca3af;
      font-size: 0.75rem;
    }

    .task-actions {
      padding: 0 1rem 0.75rem;
    }

    .action-buttons {
      display: flex;
      gap: 0.25rem;
    }

    .edit-button {
      color: #4f46e5;
      transition: all 0.2s;
    }

    .edit-button mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .edit-button:hover {
      background-color: rgba(79, 70, 229, 0.1);
      transform: scale(1.1);
    }

    .delete-button {
      color: #dc2626;
      transition: all 0.2s;
    }

    .delete-button mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .delete-button:hover {
      background-color: rgba(220, 38, 38, 0.1);
      transform: scale(1.1);
    }

    /* Status-based styling */
    .status-todo {
      border-left: 4px solid #f59e0b;
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    }

    .status-in-progress {
      border-left: 4px solid #3b82f6;
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
    }

    .status-done {
      border-left: 4px solid #10b981;
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    }

    /* Category styling */
    .category-work {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      color: #3730a3;
    }

    .category-personal {
      background: linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%);
      color: #86198f;
    }

    .category-urgent {
      background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
      color: #991b1b;
    }

    /* Status dot styling */
    .status-dot {
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
    }

    .status-dot-todo {
      background: #f59e0b;
      box-shadow: 0 0 8px rgba(245, 158, 11, 0.4);
    }

    .status-dot-in-progress {
      background: #3b82f6;
      box-shadow: 0 0 8px rgba(59, 130, 246, 0.4);
    }

    .status-dot-done {
      background: #10b981;
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
    }
  `],
})
export class TaskCardComponent {
  @Input() task!: TaskResponse;
  @Input() canEdit = false;
  @Output() edit = new EventEmitter<TaskResponse>();
  @Output() delete = new EventEmitter<TaskResponse>();

  getCardClass(): string {
    const baseClass = 'status-';
    switch (this.task.status) {
      case 'todo': return baseClass + 'todo';
      case 'in-progress': return baseClass + 'in-progress';
      case 'done': return baseClass + 'done';
      default: return baseClass + 'todo';
    }
  }

  getStatusDotClass(): string {
    const baseClass = 'status-dot-';
    switch (this.task.status) {
      case 'todo': return baseClass + 'todo';
      case 'in-progress': return baseClass + 'in-progress';
      case 'done': return baseClass + 'done';
      default: return baseClass + 'todo';
    }
  }

  getCategoryClass(): string {
    const baseClass = 'category-';
    switch (this.task.category.toLowerCase()) {
      case 'work': return baseClass + 'work';
      case 'personal': return baseClass + 'personal';
      case 'urgent': return baseClass + 'urgent';
      default: return baseClass + 'work';
    }
  }

  getInitials(firstName: string, lastName: string): string {
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.edit.emit(this.task);
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.delete.emit(this.task);
  }
}

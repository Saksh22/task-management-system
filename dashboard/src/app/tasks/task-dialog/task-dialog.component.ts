/* eslint-disable @angular-eslint/prefer-inject */
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';

import { TaskService } from '../../core/services/task.service';
import { TaskResponse, TaskCategory } from '@task-management-system/data';

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    // Angular Material used in the template
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="dialog-icon">
        </div>
        <div class="dialog-title-section">
          <h2 mat-dialog-title class="dialog-title">
            {{ isEditing ? 'Edit Task' : 'Create New Task' }}
          </h2>
          <p class="dialog-subtitle">
            {{ isEditing ? 'Update your task details' : 'Fill in the details for your new task' }}
          </p>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="taskForm" class="task-form">
          <mat-form-field appearance="outline" class="form-field">
            <mat-label>Task Title</mat-label>
            <input matInput formControlName="title" required placeholder="Enter task title" />
            <mat-error *ngIf="taskForm.get('title')?.hasError('required')">Title is required</mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="form-field">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="4" required placeholder="Describe your task..."></textarea>
            
            <mat-error *ngIf="taskForm.get('description')?.hasError('required')">Description is required</mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="form-field-half">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="todo">
                  <div class="option-content">
                    <div class="status-indicator todo"></div>
                    <span>To Do</span>
                  </div>
                </mat-option>
                <mat-option value="in-progress">
                  <div class="option-content">
                    <div class="status-indicator in-progress"></div>
                    <span>In Progress</span>
                  </div>
                </mat-option>
                <mat-option value="done">
                  <div class="option-content">
                    <div class="status-indicator done"></div>
                    <span>Done</span>
                  </div>
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="form-field-half">
              <mat-label>Category</mat-label>
              <mat-select formControlName="category">
                <mat-option *ngFor="let category of categories" [value]="category">
                  <div class="option-content">
                    <span>{{ category }}</span>
                  </div>
                </mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions class="dialog-actions">
        <button 
          mat-button 
          (click)="onCancel()" 
          class="cancel-button">
          Cancel
        </button>
        <button
          mat-raised-button
          color="primary"
          (click)="onSubmit()"
          [disabled]="taskForm.invalid || loading"
          class="submit-button"
        >
          <mat-spinner *ngIf="loading" diameter="16"></mat-spinner>
          {{ isEditing ? 'Update Task' : 'Create Task' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 1.5rem;
      max-width: 32rem;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }

    .dialog-icon {
      width: 2.5rem;
      height: 2.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
    }

    .dialog-icon mat-icon {
      color: white;
      font-size: 1.25rem;
    }

    .dialog-title-section {
      flex: 1;
    }

    .dialog-title {
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.25rem;
    }

    .dialog-subtitle {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .dialog-content {
      width: 100%;
      max-width: 28rem;
    }

    .task-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-field {
      width: 100%;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-field-half {
      width: 100%;
    }

    .option-content {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .status-indicator {
      width: 0.75rem;
      height: 0.75rem;
      border-radius: 50%;
    }

    .status-indicator.todo {
      background: #f59e0b;
    }

    .status-indicator.in-progress {
      background: #3b82f6;
    }

    .status-indicator.done {
      background: #10b981;
    }

    .category-icon {
      font-size: 1rem;
      color: #6b7280;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e5e7eb;
    }

    .cancel-button {
      color: #6b7280;
      transition: all 0.2s;
    }

    .cancel-button:hover {
      background-color: #f3f4f6;
    }

    .submit-button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .submit-button:hover {
      box-shadow: 0 0 40px rgba(102, 126, 234, 0.4);
      transform: scale(1.02);
    }

    .submit-button:disabled {
      opacity: 0.6;
      transform: none;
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

    .mat-mdc-form-field textarea {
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
      padding: 0.75rem 1rem;
    }

    .mat-mdc-option:hover {
      background-color: rgba(102, 126, 234, 0.1);
    }

    .mat-mdc-option.mdc-list-item--selected {
      background-color: rgba(102, 126, 234, 0.1);
    }

    @media (max-width: 640px) {
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .dialog-container {
        padding: 1rem;
      }
    }
  `],
})
export class TaskDialogComponent implements OnInit {
  taskForm: FormGroup;
  isEditing = false;
  loading = false;
  categories = Object.values(TaskCategory);

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskResponse | null
  ) {
    this.isEditing = !!data;
    this.taskForm = this.fb.group({
      title: [data?.title || '', Validators.required],
      description: [data?.description || '', Validators.required],
      status: [data?.status || 'todo'],
      category: [data?.category || 'Work'],
    });
  }

  // eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method, @typescript-eslint/no-empty-function
  ngOnInit(): void {}

  

  onSubmit(): void {
    if (this.taskForm.invalid) return;
    this.loading = true;

    const editingId = this.isEditing ? this.data?.id : undefined;
    const operation = editingId != null
      ? this.taskService.updateTask(editingId, this.taskForm.value)
      : this.taskService.createTask(this.taskForm.value);

    operation.subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open(
          `Task ${editingId != null ? 'updated' : 'created'} successfully!`,
          'Close',
          { duration: 3000 }
        );
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open(
          error?.error?.message || `Failed to ${editingId != null ? 'update' : 'create'} task`,
          'Close',
          { duration: 5000 }
        );
      },
    });
  }

  getCategoryIcon(category: string): string {
    switch (category.toLowerCase()) {
      case 'work': return 'work';
      case 'personal': return 'person';
      case 'urgent': return 'priority_high';
      default: return 'category';
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}

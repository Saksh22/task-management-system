/* eslint-disable @angular-eslint/prefer-inject */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Angular CDK
import { DragDropModule } from '@angular/cdk/drag-drop';

// Angular Material modules used in the template
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Services & data
import { TaskService } from '../core/services/task.service';
import { AuthService } from '../core/services/auth.service';
import { TaskDialogComponent } from '../tasks/task-dialog/task-dialog.component';
import { TaskResponse, TaskStatus, TaskCategory } from '@task-management-system/data';

// Standalone child components
import { TaskCardComponent } from '../tasks/task-card/task-card.component';
import { NavbarComponent } from '../auth/navbar/navbar.component';

import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    // CDK
    DragDropModule,

    // Material
    MatDialogModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,

    // App components
    NavbarComponent,
    TaskCardComponent,
  ],
  template: `
    <div class="dashboard-container">
      <app-navbar></app-navbar>

      <div class="dashboard-content">
        <!-- Header -->
        <div class="dashboard-header">
          <div class="header-content">
            <h1 class="dashboard-title">Task Dashboard</h1>
            <p class="dashboard-subtitle">Manage your tasks efficiently with our intuitive interface</p>
          </div>

          <button
            *ngIf="canCreateTasks"
            mat-raised-button
            color="primary"
            (click)="openTaskDialog()"
            class="new-task-button">
            New Task
          </button>
        </div>

        <!-- Filters -->
        <mat-card class="filters-card">
          <mat-card-content class="filters-content">
            <div class="filters-header">
              <h2 class="filters-title">Filter & Search</h2>
              <p class="filters-subtitle">Find and organize your tasks</p>
            </div>
            <div class="filters-form">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Search Tasks</mat-label>
                <input matInput [(ngModel)]="searchText" (input)="applyFilters()" placeholder="Search by title or description...">
                
              </mat-form-field>

              <mat-form-field appearance="outline" class="category-field">
                <mat-label>Category</mat-label>
                <mat-select [(value)]="selectedCategory" (selectionChange)="applyFilters()">
                  <mat-option value="">All Categories</mat-option>
                  <mat-option *ngFor="let category of categories" [value]="category">
                    {{category}}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="sort-field">
                <mat-label>Sort By</mat-label>
                <mat-select [(value)]="sortBy" (selectionChange)="applyFilters()">
                  <mat-option value="createdAt">Created Date</mat-option>
                  <mat-option value="updatedAt">Updated Date</mat-option>
                  <mat-option value="title">Title</mat-option>
                </mat-select>
              </mat-form-field>

              <button 
                mat-icon-button 
                (click)="toggleSortOrder(); applyFilters()" 
                [title]="sortOrder === 'ASC' ? 'Ascending' : 'Descending'"
                class="sort-button">
                <mat-icon [class.rotate-180]="sortOrder === 'DESC'">
                  {{sortOrder === 'ASC' ? 'arrow_upward' : 'arrow_downward'}}
                </mat-icon>
              </button>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Task Kanban Board -->
        <div class="kanban-board">
          <div *ngFor="let status of statuses; let i = index" 
               class="kanban-column"
               [style.animation-delay]="(0.3 + i * 0.1) + 's'">
            <div class="column-header">
              <div class="column-title-section">
                <h3 class="column-title">
                  {{getStatusDisplay(status)}}
                </h3>
                <span class="task-count">
                  {{getTasksByStatus(status).length}}
                </span>
              </div>
            </div>

            <div
              class="column-content"
              cdkDropList
              [id]="status + '-list'"
              [cdkDropListData]="getTasksByStatus(status)"
              [cdkDropListConnectedTo]="getConnectedLists()"
              (cdkDropListDropped)="onTaskDrop($event)">

              <div
                *ngFor="let task of getTasksByStatus(status); trackBy: trackByTaskId; let taskIndex = index"
                cdkDrag
                class="task-item"
                [style.animation-delay]="(taskIndex * 0.05) + 's'">
                <app-task-card
                  [task]="task"
                  [canEdit]="canCreateTasks"
                  (edit)="openTaskDialog(task)"
                  (delete)="deleteTask(task)">
                </app-task-card>
              </div>

              <div *ngIf="getTasksByStatus(status).length === 0" class="empty-state">
                <div class="empty-icon">
                  <mat-icon>inbox</mat-icon>
                </div>
                <h4 class="empty-title">No tasks in {{getStatusDisplay(status).toLowerCase()}}</h4>
                <p class="empty-description">Drag tasks here or create new ones to get started</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Task Statistics -->
        <mat-card class="stats-card">
          <mat-card-header class="stats-header">
            <mat-card-title class="stats-title">Task Overview</mat-card-title>
            <mat-card-subtitle class="stats-subtitle">Quick insights into your task management</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="stats-grid">
              <div class="stat-card total-tasks">
                <div class="stat-number">{{filteredTasks.length}}</div>
                <div class="stat-label">Total Tasks</div>
              </div>
              <div class="stat-card todo-tasks">
                <div class="stat-number">{{getTasksByStatus(taskStatus.TODO).length}}</div>
                <div class="stat-label">To Do</div>
              </div>
              <div class="stat-card progress-tasks">
                <div class="stat-number">{{getTasksByStatus(taskStatus.IN_PROGRESS).length}}</div>
                <div class="stat-label">In Progress</div>
              </div>
              <div class="stat-card completed-tasks">
                <div class="stat-number">{{getTasksByStatus(taskStatus.DONE).length}}</div>
                <div class="stat-label">Completed</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
    }

    .dashboard-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem 1rem;
      animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .dashboard-header {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    @media (min-width: 1024px) {
      .dashboard-header {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
      }
    }

    .header-content {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .dashboard-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: white;
      line-height: 1.2;
    }

    @media (min-width: 1024px) {
      .dashboard-title {
        font-size: 3rem;
      }
    }

    .dashboard-subtitle {
      color: white;
      font-size: 1.125rem;
      line-height: 1.6;
    }

    @media (min-width: 1024px) {
      .dashboard-subtitle {
        font-size: 1.25rem;
      }
    }

    .new-task-button {
      padding: 0.75rem 1.5rem;
      font-size: 1.125rem;
      font-weight: 600;
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .new-task-button:hover {
      box-shadow: 0 0 40px rgba(102, 126, 234, 0.4);
      transform: scale(1.05);
    }

    .filters-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      margin-bottom: 2rem;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
    }

    .filters-content {
      padding: 1.5rem;
    }

    .filters-header {
      margin-bottom: 1rem;
    }

    .filters-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 0.5rem;
    }

    .filters-subtitle {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .filters-form {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: end;
    }

    .search-field {
      min-width: 16rem;
      flex: 1;
    }

    .category-field,
    .sort-field {
      min-width: 12rem;
    }

    .sort-button {
      width: 3rem;
      height: 3rem;
      transition: all 0.2s;
    }

    .sort-button:hover {
      background-color: rgba(102, 126, 234, 0.1);
    }

    .rotate-180 {
      transform: rotate(180deg);
    }

    .kanban-board {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    @media (min-width: 768px) {
      .kanban-board {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 1280px) {
      .kanban-board {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .kanban-column {
      background: rgba(255, 255, 255, 0.8);
      backdrop-filter: blur(10px);
      border-radius: 1rem;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
      border: 1px solid rgba(255, 255, 255, 0.2);
      overflow: hidden;
      animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .column-header {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid rgba(229, 231, 235, 0.5);
      background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
    }

    .column-title-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .column-title {
      font-weight: 700;
      color: #111827;
      text-transform: capitalize;
      font-size: 1.125rem;
    }

    @media (min-width: 1024px) {
      .column-title {
        font-size: 1.25rem;
      }
    }

    .task-count {
      padding: 0.25rem 0.75rem;
      background: rgba(102, 126, 234, 0.1);
      color: #4f46e5;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .column-content {
      padding: 1rem 1.5rem;
      min-height: 20rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    @media (min-width: 1024px) {
      .column-content {
        min-height: 24rem;
        gap: 1rem;
      }
    }

    .task-item {
      transition: all 0.2s;
    }

    .task-item:hover {
      transform: scale(1.02);
    }

    .empty-state {
      text-align: center;
      color: #6b7280;
      padding: 3rem 0;
    }

    @media (min-width: 1024px) {
      .empty-state {
        padding: 4rem 0;
      }
    }

    .empty-icon {
      width: 4rem;
      height: 4rem;
      margin: 0 auto 1rem;
      background: #f3f4f6;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    @media (min-width: 1024px) {
      .empty-icon {
        width: 5rem;
        height: 5rem;
        margin-bottom: 1.5rem;
      }
    }

    .empty-icon mat-icon {
      font-size: 1.5rem;
      color: #9ca3af;
    }

    @media (min-width: 1024px) {
      .empty-icon mat-icon {
        font-size: 1.875rem;
      }
    }

    .empty-title {
      font-size: 1rem;
      font-weight: 500;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    @media (min-width: 1024px) {
      .empty-title {
        font-size: 1.125rem;
      }
    }

    .empty-description {
      font-size: 0.875rem;
      color: #9ca3af;
      line-height: 1.5;
    }

    .stats-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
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

    .total-tasks {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      border-color: #c7d2fe;
    }

    .todo-tasks {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-color: #fde68a;
    }

    .progress-tasks {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      border-color: #bfdbfe;
    }

    .completed-tasks {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      border-color: #a7f3d0;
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

    .total-tasks .stat-number {
      color: #4f46e5;
    }

    .todo-tasks .stat-number {
      color: #d97706;
    }

    .progress-tasks .stat-number {
      color: #2563eb;
    }

    .completed-tasks .stat-number {
      color: #059669;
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

    .total-tasks .stat-label {
      color: #3730a3;
    }

    .todo-tasks .stat-label {
      color: #92400e;
    }

    .progress-tasks .stat-label {
      color: #1d4ed8;
    }

    .completed-tasks .stat-label {
      color: #047857;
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

    /* Dropdown panel styling */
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
export class DashboardComponent implements OnInit {
  tasks: TaskResponse[] = [];
  filteredTasks: TaskResponse[] = [];

  readonly taskStatus = TaskStatus;

  searchText = '';
  selectedCategory = '';
  sortBy: 'createdAt' | 'updatedAt' | 'title' | undefined = 'createdAt';
  sortOrder: 'ASC' | 'DESC' = 'DESC';

  statuses: TaskStatus[] = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE];
  categories = Object.values(TaskCategory);

  canCreateTasks = false;

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.canCreateTasks = this.authService.hasRole(['Owner', 'Admin']);
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getTasks({
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
    }).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      },
    });
  }

  applyFilters(): void {
    let filtered = [...this.tasks];

    if (this.searchText) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(task => task.category === (this.selectedCategory as unknown as TaskCategory));
    }

    this.filteredTasks = filtered;
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
  }

  getTasksByStatus(status: TaskStatus): TaskResponse[] {
    return this.filteredTasks.filter(task => task.status === status);
  }

  getStatusDisplay(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.TODO: return 'To Do';
      case TaskStatus.IN_PROGRESS: return 'In Progress';
      case TaskStatus.DONE: return 'Done';
      default: return String(status);
    }
  }

  getConnectedLists(): string[] {
    return this.statuses.map(status => `${status}-list`);
  }

  onTaskDrop(event: CdkDragDrop<TaskResponse[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      const newStatus = this.getStatusFromContainerId(event.container.id);

      if (newStatus && task.status !== newStatus) {
        this.updateTaskStatus(task, newStatus);
      }

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

  private getStatusFromContainerId(containerId: string): TaskStatus | null {
    const status = containerId.replace('-list', '') as TaskStatus;
    return this.statuses.includes(status) ? status : null;
  }

  private updateTaskStatus(task: TaskResponse, newStatus: TaskStatus): void {
    this.taskService.updateTask(task.id, { status: newStatus }).subscribe({
      next: (updatedTask) => {
        const index = this.tasks.findIndex(t => t.id === task.id);
        if (index !== -1) {
          this.tasks[index] = updatedTask;
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Error updating task status:', error);
        this.loadTasks(); // revert on error
      },
    });
  }

  openTaskDialog(task?: TaskResponse): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '500px',
      data: task ? { ...task } : null,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadTasks();
      }
    });
  }

  deleteTask(task: TaskResponse): void {
    if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe({
        next: () => this.loadTasks(),
        error: (error) => console.error('Error deleting task:', error),
      });
    }
  }

  trackByTaskId(index: number, task: TaskResponse): number {
    return task.id;
  }
}

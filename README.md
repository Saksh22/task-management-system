# Task Management System

A comprehensive task management system built with NX monorepo architecture, featuring role-based access control, organization hierarchy, and audit logging.

## Table of Contents

- [Setup Instructions](#setup-instructions)
- [Architecture Overview](#architecture-overview)
- [Data Model Explanation](#data-model-explanation)
- [Access Control Implementation](#access-control-implementation)
- [API Documentation](#api-documentation)
- [Future Considerations](#future-considerations)

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd task-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DB_DATABASE=task_management.db
   
   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=1d
   
   # Application Configuration
   NODE_ENV=development
   PORT=3000
   ```

4. **Initialize the database**
   ```bash
   # The database will be automatically created on first run
   # Run the permission fix endpoint to ensure proper role-permission mapping
   curl -X GET http://localhost:3000/auth/fix-permissions
   ```

### Running the Application

#### Option 1: Run Both Applications
```bash
# Start both backend and frontend
npm run start:all
```

#### Option 2: Run Applications Separately

**Backend (API)**
```bash
npm run start:api
# API will be available at http://localhost:3000
```

**Frontend (Dashboard)**
```bash
npm start
# Dashboard will be available at http://localhost:4200
```

#### Option 3: Development Mode
```bash
# Run in development mode with hot reload
nx serve api --watch
nx serve dashboard --watch
```

### Building for Production
```bash
npm run build
```

## Architecture Overview

### NX Monorepo Layout

This project uses NX monorepo architecture for better code organization, shared libraries, and efficient builds.

```
task-management-system/
├── api/                    # NestJS Backend API
├── dashboard/              # Angular Frontend Application
├── auth/                   # Shared Authentication Library
├── data/                   # Shared Data Models & DTOs
├── api-e2e/               # API End-to-End Tests
├── dashboard-e2e/         # Frontend E2E Tests
└── dist/                  # Built Applications
```

### Shared Libraries

#### `@task-management-system/auth`
- **Purpose**: Centralized authentication and authorization logic
- **Exports**: Guards, Decorators, Services
- **Key Components**:
  - `JwtAuthGuard`: JWT token validation
  - `RolesGuard`: Role-based access control
  - `PermissionsGuard`: Permission-based access control
  - `@CurrentUser()`: Decorator to inject authenticated user
  - `@Roles()`: Decorator to specify required roles
  - `@Permissions()`: Decorator to specify required permissions

#### `@task-management-system/data`
- **Purpose**: Shared data models, DTOs, and interfaces
- **Exports**: Entities, DTOs, Enums, Interfaces
- **Key Components**:
  - Entity definitions (User, Task, Organization, Role, Permission, AuditLog)
  - DTOs for API requests/responses
  - Type definitions for type safety

### Rationale for NX Monorepo

1. **Code Reusability**: Shared libraries prevent code duplication
2. **Type Safety**: Shared types ensure consistency across frontend and backend
3. **Efficient Builds**: NX's dependency graph optimizes build times
4. **Consistent Tooling**: Unified linting, testing, and formatting
5. **Simplified Deployment**: Single repository for coordinated releases

## Data Model Explanation

### Entity Relationship Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Organization  │    │      User       │    │      Role       │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ id (PK)         │    │ id (PK)         │    │ id (PK)         │
│ name            │◄───┤ organizationId  │    │ name (enum)     │
│ parentId (FK)   │    │ roleId (FK)     │───►│ description     │
│ level           │    │ email           │    │                 │
│ createdAt       │    │ password        │    │                 │
│ updatedAt       │    │ firstName       │    │                 │
└─────────────────┘    │ lastName        │    │                 │
         │              │ createdAt       │    │                 │
         │              │ updatedAt       │    │                 │
         │              └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         │                       │                       │
         │              ┌─────────────────┐              │
         │              │      Task       │              │
         │              ├─────────────────┤              │
         └──────────────►│ organizationId  │              │
                        │ userId (FK)     │              │
                        │ title           │              │
                        │ description     │              │
                        │ status (enum)   │              │
                        │ category (enum) │              │
                        │ sortOrder       │              │
                        │ createdAt       │              │
                        │ updatedAt       │              │
                        └─────────────────┘              │
                                                         │
                        ┌─────────────────┐              │
                        │   Permission    │              │
                        ├─────────────────┤              │
                        │ id (PK)         │              │
                        │ name (enum)     │◄─────────────┘
                        │ description     │
                        │ createdAt       │
                        │ updatedAt       │
                        └─────────────────┘
                                 │
                        ┌─────────────────┐
                        │  AuditLog       │
                        ├─────────────────┤
                        │ id (PK)         │
                        │ userId (FK)     │
                        │ action          │
                        │ resource        │
                        │ resourceId      │
                        │ details         │
                        │ createdAt       │
                        └─────────────────┘
```

### Schema Description

#### Core Entities

**Organization**
- Hierarchical structure with parent-child relationships
- Supports multi-level organizations (level 1 = top-level, level 2+ = subsidiaries)
- Self-referencing foreign key for parent organization

**User**
- Belongs to one organization and has one role
- Password hashing with bcrypt
- Email uniqueness constraint
- Audit trail for all user actions

**Role**
- Three predefined roles: Owner, Admin, Viewer
- Many-to-many relationship with permissions
- Role hierarchy: Owner > Admin > Viewer

**Permission**
- Granular permissions for specific actions
- Examples: create:task, read:task, update:task, delete:task, manage:users
- Many-to-many relationship with roles

**Task**
- Belongs to a user and organization
- Status tracking (todo, in-progress, done)
- Category classification (work, personal, urgent, low-priority)
- Sort order for custom ordering

**AuditLog**
- Comprehensive audit trail
- Tracks all user actions with timestamps
- Includes resource information and action details

## 🔐 Access Control Implementation

### Role-Based Access Control (RBAC)

The system implements a three-tier role hierarchy:

1. **Owner**: Full system access
2. **Admin**: Management capabilities within organization
3. **Viewer**: Read-only access

### Permission System

Permissions are granular and resource-specific:

```typescript
enum PermissionType {
  CREATE_TASK = 'create:task',
  READ_TASK = 'read:task',
  UPDATE_TASK = 'update:task',
  DELETE_TASK = 'delete:task',
  READ_AUDIT_LOG = 'read:audit-log',
  MANAGE_USERS = 'manage:users',
  MANAGE_ORGANIZATION = 'manage:organization'
}
```

## API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication Endpoints

#### POST `/auth/login`
Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "Admin",
    "organization": {
      "id": 1,
      "name": "Acme Corp",
      "level": 1
    }
  }
}
```

#### POST `/auth/register`
Register a new user and organization.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "organizationName": "Acme Corp",
  "role": "Owner"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR1cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "Owner",
    "organization": {
      "id": 1,
      "name": "Acme Corp",
      "level": 1
    }
  }
}
```

#### GET `/auth/fix-permissions`
Initialize role-permission mappings (development only).

**Response:**
```json
{
  "message": "Permissions have been verified and updated"
}
```

### Task Management Endpoints

#### POST `/tasks`
Create a new task.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "status": "todo",
  "category": "Work",
  "sortOrder": 1
}
```

**Response:**
```json
{
  "id": 1,
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "status": "todo",
  "category": "Work",
  "sortOrder": 1,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com"
  }
}
```

#### GET `/tasks`
Get all tasks with optional filtering.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Query Parameters:**
- `status`: Filter by task status (todo, in-progress, done)
- `category`: Filter by task category (Work, Personal, Urgent, Low Priority)
- `search`: Search in title and description
- `sortBy`: Sort field (createdAt, updatedAt, title, sortOrder)
- `sortOrder`: Sort direction (ASC, DESC)

**Example:**
```
GET /tasks?status=todo&category=Work&sortBy=createdAt&sortOrder=DESC
```

**Response:**
```json
[
  {
    "id": 1,
    "title": "Complete project documentation",
    "description": "Write comprehensive documentation for the API",
    "status": "todo",
    "category": "Work",
    "sortOrder": 1,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z",
    "user": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "user@example.com"
    }
  }
]
```

#### GET `/tasks/:id`
Get a specific task by ID.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "id": 1,
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "status": "todo",
  "category": "Work",
  "sortOrder": 1,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com"
  }
}
```

#### PUT `/tasks/:id`
Update a task.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "status": "in-progress",
  "category": "Work",
  "sortOrder": 1
}
```

**Response:**
```json
{
  "id": 1,
  "title": "Complete project documentation",
  "description": "Write comprehensive documentation for the API",
  "status": "in-progress",
  "category": "Work",
  "sortOrder": 1,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T11:45:00Z",
  "user": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com"
  }
}
```

#### DELETE `/tasks/:id`
Delete a task.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```
204 No Content
```

### User Management Endpoints

#### GET `/users`
Get all users in the organization (Admin/Owner only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": {
      "id": 1,
      "name": "Admin"
    },
    "organization": {
      "id": 1,
      "name": "Acme Corp",
      "level": 1
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

#### GET `/users/:id`
Get a specific user by ID (Admin/Owner only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": {
    "id": 1,
    "name": "Admin"
  },
  "organization": {
    "id": 1,
    "name": "Acme Corp",
    "level": 1
  },
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### Audit Log Endpoints

#### GET `/audit/logs`
Get audit logs (Admin/Owner only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Query Parameters:**
- `action`: Filter by action type
- `resource`: Filter by resource type
- `userId`: Filter by user ID
- `startDate`: Filter by start date
- `endDate`: Filter by end date

**Response:**
```json
[
  {
    "id": 1,
    "action": "CREATE",
    "resource": "Task",
    "resourceId": 1,
    "details": "Task created: Complete project documentation",
    "createdAt": "2024-01-15T10:30:00Z",
    "user": {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "user@example.com"
    }
  }
]
```

### Error Responses

All endpoints return consistent error responses:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `204`: No Content
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `500`: Internal Server Error

## Future Considerations

### Advanced Role Delegation

**Current State**: Fixed role hierarchy (Owner > Admin > Viewer)

**Future Enhancements**:
- **Custom Roles**: Allow organizations to create custom roles with specific permission sets
- **Role Delegation**: Temporary role assignment for specific tasks or time periods
- **Role Inheritance**: Child organizations inherit parent organization roles
- **Role Templates**: Predefined role templates for common organizational structures


# Construction Management API

A RESTful API for managing construction projects, users, and daily progress reports (DPR). Built with Node.js, Express, and SQLite.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Setup](#database-setup)
- [Installation](#installation)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Example API Requests](#example-api-requests)
- [Authentication](#authentication)
- [Error Handling](#error-handling)

## 🛠 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime environment |
| Express.js | 4.18.x | Web framework |
| SQLite | 3.x | Database (file-based, no server needed) |
| Sequelize | 6.35.x | ORM |
| JWT | 9.0.x | Authentication |
| bcryptjs | 2.4.x | Password hashing |
| express-validator | 7.0.x | Input validation |

## ✨ Features

- **User Management**: Registration, login, profile management
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Admin, Manager, Worker roles
- **Project Management**: CRUD operations for construction projects
- **Daily Progress Reports (DPR)**: Track daily work progress
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Proper HTTP status codes and messages

## 📁 Project Structure

```
backend-api/
├── database/
│   └── schema.sql          # SQLite database schema
├── src/
│   ├── config/
│   │   └── database.js     # Database configuration
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── project.controller.js
│   │   └── dpr.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── validation.middleware.js
│   ├── models/
│   │   ├── index.js        # Model associations
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── DailyReport.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── project.routes.js
│   │   └── dpr.routes.js
│   ├── database/
│   │   └── init.js         # Database initialization script
│   └── server.js           # Main entry point
├── .env.example            # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🗄 Database Setup

### Prerequisites
- No database server needed! SQLite is file-based and included with the project.
- The database file will be automatically created at `database/construction.sqlite`

### Option 1: Automatic Setup (Recommended)

Just start the server! Sequelize will automatically create the SQLite database file and all tables.

```bash
npm run dev
```

### Option 2: Using Init Script (with sample data)

```bash
npm run db:init
```

This creates tables and seeds sample data with test accounts:
- Admin: `admin@construction.com` / `Admin@123`
- Manager: `manager@construction.com` / `Manager@123`
- Worker: `worker@construction.com` / `Worker@123`

## 📦 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd backend-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your settings
```

4. **Edit .env file** (optional - defaults work out of the box)
```env
NODE_ENV=development
PORT=3000
DB_PATH=  # Leave empty for default: database/construction.sqlite
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
```

## 🚀 Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start at `http://localhost:3000`

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login user | Public |
| GET | `/auth/profile` | Get user profile | Private |
| PUT | `/auth/profile` | Update profile | Private |
| PUT | `/auth/change-password` | Change password | Private |

### Projects

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/projects` | Create project | Admin, Manager |
| GET | `/projects` | List all projects | Private |
| GET | `/projects/:id` | Get project details | Private |
| PUT | `/projects/:id` | Update project | Admin, Manager |
| DELETE | `/projects/:id` | Delete project | Admin only |

### Daily Progress Reports (DPR)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/projects/:id/dpr` | Create DPR | Private |
| GET | `/projects/:id/dpr` | List project DPRs | Private |
| GET | `/projects/:id/dpr/:dprId` | Get DPR details | Private |
| PUT | `/projects/:id/dpr/:dprId` | Update DPR | Author/Admin |
| DELETE | `/projects/:id/dpr/:dprId` | Delete DPR | Author/Admin |

## 📝 Example API Requests

### Using cURL

#### Register a User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123",
    "phone": "+1234567890"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

#### Create a Project (requires JWT token)
```bash
curl -X POST http://localhost:3000/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Office Building Construction",
    "description": "A 10-story office building",
    "startDate": "2026-04-01",
    "endDate": "2027-03-31",
    "budget": 2500000,
    "location": "456 Business Ave"
  }'
```

#### Get All Projects
```bash
curl -X GET "http://localhost:3000/projects?limit=10&offset=0" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Projects by Status
```bash
curl -X GET "http://localhost:3000/projects?status=active" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Create a Daily Progress Report
```bash
curl -X POST http://localhost:3000/projects/1/dpr \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "date": "2026-03-15",
    "work_description": "Foundation work completed for blocks A and B",
    "weather": "sunny",
    "worker_count": 25,
    "materials_used": "Concrete, Steel rods, Sand",
    "issues_faced": "None"
  }'
```

#### Get DPRs for a Project
```bash
curl -X GET "http://localhost:3000/projects/1/dpr?limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get DPRs by Date Range
```bash
curl -X GET "http://localhost:3000/projects/1/dpr?startDate=2026-03-01&endDate=2026-03-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

Import the provided Postman collection (`postman_collection.json`) which includes all API requests with environment variables configured.

## 🔐 Authentication

This API uses JWT (JSON Web Token) for authentication.

### How it works:
1. Register or login to get a JWT token
2. Include the token in the `Authorization` header for protected routes:
   ```
   Authorization: Bearer <your-jwt-token>
   ```
3. Tokens expire after 7 days (configurable via `JWT_EXPIRES_IN`)

### Role-Based Access Control

| Role | Permissions |
|------|-------------|
| **Admin** | Full access to all resources |
| **Manager** | Create/update own projects, create DPRs |
| **Worker** | View projects, create own DPRs |

## ⚠️ Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

## 📊 Database Schema

### Users Table
- `id` (INT, PK, Auto-increment)
- `name` (VARCHAR 100)
- `email` (VARCHAR 255, Unique)
- `password_hash` (VARCHAR 255)
- `phone` (VARCHAR 20)
- `role` (ENUM: admin, manager, worker)
- `is_active` (BOOLEAN)
- `created_at`, `updated_at` (TIMESTAMP)

### Projects Table
- `id` (INT, PK, Auto-increment)
- `name` (VARCHAR 200)
- `description` (TEXT)
- `start_date`, `end_date` (DATE)
- `budget` (DECIMAL 15,2)
- `location` (VARCHAR 255)
- `status` (ENUM: planned, active, completed, on_hold, cancelled)
- `created_by` (FK → users.id)
- `created_at`, `updated_at` (TIMESTAMP)

### Daily Reports Table
- `id` (INT, PK, Auto-increment)
- `project_id` (FK → projects.id)
- `user_id` (FK → users.id)
- `date` (DATE)
- `work_description` (TEXT)
- `weather` (VARCHAR 50)
- `worker_count` (INT)
- `materials_used`, `equipment_used`, `issues_faced`, `safety_incidents` (TEXT)
- `created_at`, `updated_at` (TIMESTAMP)

## 👥 Author

Backend Developer Intern Project

## 📄 License

MIT License

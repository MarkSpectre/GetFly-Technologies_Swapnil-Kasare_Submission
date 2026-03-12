-- =====================================================
-- Construction Management System Database Schema
-- SQLite Database Script
-- Created: March 2026
-- =====================================================

-- Note: SQLite database file is created automatically by Sequelize
-- This script is for reference or manual database setup

-- =====================================================
-- Drop existing tables (if re-running script)
-- =====================================================
DROP TABLE IF EXISTS daily_reports;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- =====================================================
-- USERS TABLE
-- Stores all user accounts (admin, manager, worker)
-- =====================================================
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    role TEXT NOT NULL DEFAULT 'worker' CHECK(role IN ('admin', 'manager', 'worker')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- =====================================================
-- PROJECTS TABLE
-- Stores construction project information
-- =====================================================
CREATE TABLE projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE DEFAULT NULL,
    budget DECIMAL(15, 2) DEFAULT NULL,
    location VARCHAR(255) DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned', 'active', 'completed', 'on_hold', 'cancelled')),
    created_by INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_projects_start_date ON projects(start_date);
CREATE INDEX idx_projects_end_date ON projects(end_date);

-- =====================================================
-- DAILY_REPORTS TABLE (DPR)
-- Stores daily progress reports for projects
-- =====================================================
CREATE TABLE daily_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date DATE NOT NULL,
    work_description TEXT NOT NULL,
    weather VARCHAR(50) DEFAULT NULL,
    worker_count INTEGER NOT NULL DEFAULT 0,
    materials_used TEXT DEFAULT NULL,
    equipment_used TEXT DEFAULT NULL,
    issues_faced TEXT DEFAULT NULL,
    safety_incidents TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    
    -- Unique constraint: One report per user per project per day
    UNIQUE (project_id, date, user_id)
);

-- Indexes for performance
CREATE INDEX idx_daily_reports_project ON daily_reports(project_id);
CREATE INDEX idx_daily_reports_user ON daily_reports(user_id);
CREATE INDEX idx_daily_reports_date ON daily_reports(date);

-- =====================================================
-- INSERT SAMPLE DATA (Optional - for testing)
-- Use 'npm run db:init' for properly hashed passwords instead
-- =====================================================

-- Insert sample admin user (password: Admin@123)
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('Admin User', 'admin@construction.com', '$2a$10$xVqYLGV/VhYiJwmPsHhJm.3bqx3LqZ1pZ8qZzRkVJ3KzPCnhvqZsy', '+1234567890', 'admin');

-- Insert sample manager user (password: Manager@123)
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('Project Manager', 'manager@construction.com', '$2a$10$xVqYLGV/VhYiJwmPsHhJm.3bqx3LqZ1pZ8qZzRkVJ3KzPCnhvqZsy', '+1234567891', 'manager');

-- Insert sample worker user (password: Worker@123)
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('Site Worker', 'worker@construction.com', '$2a$10$xVqYLGV/VhYiJwmPsHhJm.3bqx3LqZ1pZ8qZzRkVJ3KzPCnhvqZsy', '+1234567892', 'worker');

-- Insert sample project
INSERT INTO projects (name, description, start_date, end_date, budget, location, status, created_by) VALUES
('City Tower Construction', 'A 20-story commercial building in downtown area', '2026-03-15', '2027-06-30', 5000000.00, '123 Main Street, Downtown', 'planned', 1);

-- Insert sample daily report
INSERT INTO daily_reports (project_id, user_id, date, work_description, weather, worker_count, materials_used, issues_faced) VALUES
(1, 2, '2026-03-15', 'Site preparation and foundation marking completed. Safety barriers installed around perimeter.', 'sunny', 15, 'Concrete markers, Safety barriers, Measuring equipment', 'Minor delay due to equipment delivery');

-- =====================================================
-- END OF SCHEMA
-- =====================================================

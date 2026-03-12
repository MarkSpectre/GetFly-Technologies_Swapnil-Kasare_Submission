/**
 * Database Initialization Script
 * Run this script to create tables and seed initial data
 * 
 * Usage: npm run db:init
 */

require('dotenv').config();
const { sequelize } = require('../config/database');
const { User, Project, DailyReport } = require('../models');
const bcrypt = require('bcryptjs');

const initDatabase = async () => {
    try {
        console.log('🔄 Connecting to database...');
        await sequelize.authenticate();
        console.log('✅ Database connection established.\n');

        console.log('🔄 Synchronizing models (creating tables)...');
        await sequelize.sync({ force: true }); // WARNING: This drops existing tables!
        console.log('✅ Database tables created.\n');

        console.log('🔄 Seeding initial data...');
        
        // Create admin user
        const adminPassword = await bcrypt.hash('Admin@123', 10);
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@construction.com',
            password_hash: adminPassword,
            phone: '+1234567890',
            role: 'admin'
        }, { hooks: false }); // Skip hooks since we already hashed
        console.log('  ✓ Created admin user: admin@construction.com / Admin@123');

        // Create manager user
        const managerPassword = await bcrypt.hash('Manager@123', 10);
        const manager = await User.create({
            name: 'Project Manager',
            email: 'manager@construction.com',
            password_hash: managerPassword,
            phone: '+1234567891',
            role: 'manager'
        }, { hooks: false });
        console.log('  ✓ Created manager user: manager@construction.com / Manager@123');

        // Create worker user
        const workerPassword = await bcrypt.hash('Worker@123', 10);
        const worker = await User.create({
            name: 'Site Worker',
            email: 'worker@construction.com',
            password_hash: workerPassword,
            phone: '+1234567892',
            role: 'worker'
        }, { hooks: false });
        console.log('  ✓ Created worker user: worker@construction.com / Worker@123');

        // Create sample project
        const project = await Project.create({
            name: 'City Tower Construction',
            description: 'A 20-story commercial building in downtown area with modern amenities',
            start_date: '2026-03-15',
            end_date: '2027-06-30',
            budget: 5000000.00,
            location: '123 Main Street, Downtown',
            status: 'active',
            created_by: manager.id
        });
        console.log('  ✓ Created sample project: City Tower Construction');

        // Create sample DPR
        await DailyReport.create({
            project_id: project.id,
            user_id: manager.id,
            date: '2026-03-15',
            work_description: 'Site preparation and foundation marking completed. Safety barriers installed around perimeter. Initial ground survey conducted.',
            weather: 'sunny',
            worker_count: 15,
            materials_used: 'Concrete markers, Safety barriers, Measuring equipment',
            equipment_used: 'Surveying tools, Excavator',
            issues_faced: 'Minor delay due to equipment delivery'
        });
        console.log('  ✓ Created sample daily report');

        console.log('\n✅ Database initialization completed successfully!');
        console.log('\n📋 Test Accounts:');
        console.log('   Admin:   admin@construction.com / Admin@123');
        console.log('   Manager: manager@construction.com / Manager@123');
        console.log('   Worker:  worker@construction.com / Worker@123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
};

initDatabase();

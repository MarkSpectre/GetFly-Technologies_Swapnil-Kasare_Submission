const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define('Project', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Project name is required' },
            len: { args: [2, 200], msg: 'Project name must be between 2 and 200 characters' }
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: { msg: 'Please provide a valid start date' }
        }
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        validate: {
            isDate: { msg: 'Please provide a valid end date' },
            isAfterStartDate(value) {
                if (value && this.start_date && new Date(value) < new Date(this.start_date)) {
                    throw new Error('End date must be after start date');
                }
            }
        }
    },
    budget: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
        validate: {
            isDecimal: { msg: 'Budget must be a valid number' },
            min: { args: [0], msg: 'Budget cannot be negative' }
        }
    },
    location: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('planned', 'active', 'completed', 'on_hold', 'cancelled'),
        defaultValue: 'planned',
        allowNull: false
    },
    created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    }
}, {
    tableName: 'projects'
});

module.exports = Project;

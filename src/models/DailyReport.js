const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DailyReport = sequelize.define('DailyReport', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    project_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id'
        }
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: { msg: 'Please provide a valid date' }
        }
    },
    work_description: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: { msg: 'Work description is required' }
        }
    },
    weather: {
        type: DataTypes.STRING(50),
        allowNull: true,
        validate: {
            isIn: {
                args: [['sunny', 'cloudy', 'rainy', 'stormy', 'windy', 'snowy', 'foggy', 'hot', 'cold', 'mild', 'other']],
                msg: 'Invalid weather condition'
            }
        }
    },
    worker_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            isInt: { msg: 'Worker count must be a valid integer' },
            min: { args: [0], msg: 'Worker count cannot be negative' }
        }
    },
    materials_used: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    equipment_used: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    issues_faced: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    safety_incidents: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'daily_reports',
    indexes: [
        {
            unique: true,
            fields: ['project_id', 'date', 'user_id'],
            name: 'unique_daily_report'
        }
    ]
});

module.exports = DailyReport;

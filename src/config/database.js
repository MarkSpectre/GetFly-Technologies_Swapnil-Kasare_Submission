const { Sequelize } = require('sequelize');
const path = require('path');

// SQLite database file path
const dbPath = process.env.DB_PATH || path.join(__dirname, '../../database/construction.sqlite');

// Create Sequelize instance with SQLite connection
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
});

module.exports = { sequelize, Sequelize };

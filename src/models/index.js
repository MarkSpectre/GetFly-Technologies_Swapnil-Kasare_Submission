const User = require('./User');
const Project = require('./Project');
const DailyReport = require('./DailyReport');

// Define associations

// User - Project relationship (One to Many)
User.hasMany(Project, {
    foreignKey: 'created_by',
    as: 'projects'
});
Project.belongsTo(User, {
    foreignKey: 'created_by',
    as: 'creator'
});

// Project - DailyReport relationship (One to Many)
Project.hasMany(DailyReport, {
    foreignKey: 'project_id',
    as: 'dailyReports',
    onDelete: 'CASCADE'
});
DailyReport.belongsTo(Project, {
    foreignKey: 'project_id',
    as: 'project'
});

// User - DailyReport relationship (One to Many)
User.hasMany(DailyReport, {
    foreignKey: 'user_id',
    as: 'reports'
});
DailyReport.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'author'
});

module.exports = {
    User,
    Project,
    DailyReport
};

const { Op } = require('sequelize');
const { Project, User, DailyReport } = require('../models');

/**
 * Create a new project
 * POST /projects
 * Access: Admin, Manager
 */
const createProject = async (req, res, next) => {
    try {
        const { name, description, startDate, endDate, budget, location, status } = req.body;
        
        const project = await Project.create({
            name,
            description,
            start_date: startDate,
            end_date: endDate || null,
            budget: budget || null,
            location: location || null,
            status: status || 'planned',
            created_by: req.user.id
        });
        
        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            data: {
                projectId: project.id,
                project: {
                    id: project.id,
                    name: project.name,
                    description: project.description,
                    startDate: project.start_date,
                    endDate: project.end_date,
                    budget: project.budget,
                    location: project.location,
                    status: project.status,
                    createdBy: req.user.id,
                    createdAt: project.created_at
                }
            }
        });
    } catch (error) {
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors.map(e => ({
                    field: e.path,
                    message: e.message
                }))
            });
        }
        next(error);
    }
};

/**
 * Get all projects
 * GET /projects
 * Query params: status, limit, offset
 */
const getAllProjects = async (req, res, next) => {
    try {
        const { status, limit = 10, offset = 0 } = req.query;
        
        // Build where clause
        const whereClause = {};
        if (status) {
            whereClause.status = status;
        }
        
        // Fetch projects with pagination
        const { count, rows: projects } = await Project.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email']
                }
            ],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
        
        res.status(200).json({
            success: true,
            data: {
                projects: projects.map(p => ({
                    id: p.id,
                    name: p.name,
                    description: p.description,
                    startDate: p.start_date,
                    endDate: p.end_date,
                    budget: p.budget,
                    location: p.location,
                    status: p.status,
                    creator: p.creator,
                    createdAt: p.created_at,
                    updatedAt: p.updated_at
                })),
                pagination: {
                    total: count,
                    limit: parseInt(limit),
                    offset: parseInt(offset),
                    hasMore: (parseInt(offset) + projects.length) < count
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single project by ID
 * GET /projects/:id
 * Returns project with related DPRs
 */
const getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const project = await Project.findByPk(id, {
            include: [
                {
                    model: User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: DailyReport,
                    as: 'dailyReports',
                    include: [
                        {
                            model: User,
                            as: 'author',
                            attributes: ['id', 'name']
                        }
                    ],
                    order: [['date', 'DESC']],
                    limit: 10 // Last 10 DPRs
                }
            ]
        });
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: {
                project: {
                    id: project.id,
                    name: project.name,
                    description: project.description,
                    startDate: project.start_date,
                    endDate: project.end_date,
                    budget: project.budget,
                    location: project.location,
                    status: project.status,
                    creator: project.creator,
                    createdAt: project.created_at,
                    updatedAt: project.updated_at,
                    dailyReports: project.dailyReports.map(dpr => ({
                        id: dpr.id,
                        date: dpr.date,
                        workDescription: dpr.work_description,
                        weather: dpr.weather,
                        workerCount: dpr.worker_count,
                        author: dpr.author,
                        createdAt: dpr.created_at
                    }))
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update project
 * PUT /projects/:id
 * Access: Admin, Manager (creator only for manager)
 */
const updateProject = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description, startDate, endDate, budget, location, status } = req.body;
        
        const project = await Project.findByPk(id);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Check authorization: Admin can update any, Manager only their own
        if (req.user.role === 'manager' && project.created_by !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only update projects you created'
            });
        }
        
        // Build update object
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (startDate !== undefined) updateData.start_date = startDate;
        if (endDate !== undefined) updateData.end_date = endDate;
        if (budget !== undefined) updateData.budget = budget;
        if (location !== undefined) updateData.location = location;
        if (status !== undefined) updateData.status = status;
        
        await project.update(updateData);
        
        res.status(200).json({
            success: true,
            message: 'Project updated successfully',
            data: {
                project: {
                    id: project.id,
                    name: project.name,
                    description: project.description,
                    startDate: project.start_date,
                    endDate: project.end_date,
                    budget: project.budget,
                    location: project.location,
                    status: project.status,
                    createdBy: project.created_by,
                    updatedAt: project.updated_at
                }
            }
        });
    } catch (error) {
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors.map(e => ({
                    field: e.path,
                    message: e.message
                }))
            });
        }
        next(error);
    }
};

/**
 * Delete project
 * DELETE /projects/:id
 * Access: Admin only
 */
const deleteProject = async (req, res, next) => {
    try {
        const { id } = req.params;
        
        const project = await Project.findByPk(id);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Get count of related DPRs for info
        const dprCount = await DailyReport.count({ where: { project_id: id } });
        
        await project.destroy();
        
        res.status(200).json({
            success: true,
            message: `Project deleted successfully. ${dprCount} related daily reports were also removed.`,
            data: {
                deletedProjectId: parseInt(id),
                deletedDprCount: dprCount
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject
};

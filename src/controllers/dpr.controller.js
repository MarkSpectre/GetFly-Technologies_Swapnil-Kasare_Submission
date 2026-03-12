const { Op } = require('sequelize');
const { DailyReport, Project, User } = require('../models');

/**
 * Create a Daily Progress Report for a project
 * POST /projects/:id/dpr
 */
const createDpr = async (req, res, next) => {
    try {
        const { id: projectId } = req.params;
        const { 
            date, 
            work_description, 
            weather, 
            worker_count,
            materials_used,
            equipment_used,
            issues_faced,
            safety_incidents
        } = req.body;
        
        // Check if project exists
        const project = await Project.findByPk(projectId);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Check if project is active (optional: can create DPR for planned/active projects)
        if (project.status === 'completed' || project.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: `Cannot create DPR for a ${project.status} project`
            });
        }
        
        // Check for duplicate DPR (same project, same date, same user)
        const existingDpr = await DailyReport.findOne({
            where: {
                project_id: projectId,
                date: date,
                user_id: req.user.id
            }
        });
        
        if (existingDpr) {
            return res.status(400).json({
                success: false,
                message: 'A daily report already exists for this project on this date by you'
            });
        }
        
        // Create DPR
        const dpr = await DailyReport.create({
            project_id: projectId,
            user_id: req.user.id,
            date,
            work_description,
            weather: weather || null,
            worker_count,
            materials_used: materials_used || null,
            equipment_used: equipment_used || null,
            issues_faced: issues_faced || null,
            safety_incidents: safety_incidents || null
        });
        
        res.status(201).json({
            success: true,
            message: 'Daily Progress Report created successfully',
            data: {
                dprId: dpr.id,
                dpr: {
                    id: dpr.id,
                    projectId: dpr.project_id,
                    userId: dpr.user_id,
                    date: dpr.date,
                    workDescription: dpr.work_description,
                    weather: dpr.weather,
                    workerCount: dpr.worker_count,
                    materialsUsed: dpr.materials_used,
                    equipmentUsed: dpr.equipment_used,
                    issuesFaced: dpr.issues_faced,
                    safetyIncidents: dpr.safety_incidents,
                    createdAt: dpr.created_at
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
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                success: false,
                message: 'A daily report already exists for this project on this date by you'
            });
        }
        next(error);
    }
};

/**
 * Get all DPRs for a project
 * GET /projects/:id/dpr
 * Query params: date, startDate, endDate, limit, offset
 */
const getProjectDprs = async (req, res, next) => {
    try {
        const { id: projectId } = req.params;
        const { date, startDate, endDate, limit = 20, offset = 0 } = req.query;
        
        // Check if project exists
        const project = await Project.findByPk(projectId);
        
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }
        
        // Build where clause
        const whereClause = { project_id: projectId };
        
        // Filter by specific date
        if (date) {
            whereClause.date = date;
        }
        
        // Filter by date range
        if (startDate && endDate) {
            whereClause.date = {
                [Op.between]: [startDate, endDate]
            };
        } else if (startDate) {
            whereClause.date = {
                [Op.gte]: startDate
            };
        } else if (endDate) {
            whereClause.date = {
                [Op.lte]: endDate
            };
        }
        
        // Fetch DPRs with pagination
        const { count, rows: dprs } = await DailyReport.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'author',
                    attributes: ['id', 'name', 'email']
                }
            ],
            order: [['date', 'DESC'], ['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });
        
        res.status(200).json({
            success: true,
            data: {
                project: {
                    id: project.id,
                    name: project.name
                },
                dprs: dprs.map(dpr => ({
                    id: dpr.id,
                    date: dpr.date,
                    workDescription: dpr.work_description,
                    weather: dpr.weather,
                    workerCount: dpr.worker_count,
                    materialsUsed: dpr.materials_used,
                    equipmentUsed: dpr.equipment_used,
                    issuesFaced: dpr.issues_faced,
                    safetyIncidents: dpr.safety_incidents,
                    author: dpr.author,
                    createdAt: dpr.created_at,
                    updatedAt: dpr.updated_at
                })),
                pagination: {
                    total: count,
                    limit: parseInt(limit),
                    offset: parseInt(offset),
                    hasMore: (parseInt(offset) + dprs.length) < count
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single DPR by ID
 * GET /projects/:projectId/dpr/:dprId
 */
const getDprById = async (req, res, next) => {
    try {
        const { id: projectId, dprId } = req.params;
        
        const dpr = await DailyReport.findOne({
            where: {
                id: dprId,
                project_id: projectId
            },
            include: [
                {
                    model: User,
                    as: 'author',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: Project,
                    as: 'project',
                    attributes: ['id', 'name', 'status']
                }
            ]
        });
        
        if (!dpr) {
            return res.status(404).json({
                success: false,
                message: 'Daily Progress Report not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: {
                dpr: {
                    id: dpr.id,
                    date: dpr.date,
                    workDescription: dpr.work_description,
                    weather: dpr.weather,
                    workerCount: dpr.worker_count,
                    materialsUsed: dpr.materials_used,
                    equipmentUsed: dpr.equipment_used,
                    issuesFaced: dpr.issues_faced,
                    safetyIncidents: dpr.safety_incidents,
                    author: dpr.author,
                    project: dpr.project,
                    createdAt: dpr.created_at,
                    updatedAt: dpr.updated_at
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update DPR
 * PUT /projects/:projectId/dpr/:dprId
 * Only author can update their own DPR (or admin)
 */
const updateDpr = async (req, res, next) => {
    try {
        const { id: projectId, dprId } = req.params;
        const { 
            work_description, 
            weather, 
            worker_count,
            materials_used,
            equipment_used,
            issues_faced,
            safety_incidents
        } = req.body;
        
        const dpr = await DailyReport.findOne({
            where: {
                id: dprId,
                project_id: projectId
            }
        });
        
        if (!dpr) {
            return res.status(404).json({
                success: false,
                message: 'Daily Progress Report not found'
            });
        }
        
        // Check authorization: Only author or admin can update
        if (req.user.role !== 'admin' && dpr.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own daily reports'
            });
        }
        
        // Build update object
        const updateData = {};
        if (work_description !== undefined) updateData.work_description = work_description;
        if (weather !== undefined) updateData.weather = weather;
        if (worker_count !== undefined) updateData.worker_count = worker_count;
        if (materials_used !== undefined) updateData.materials_used = materials_used;
        if (equipment_used !== undefined) updateData.equipment_used = equipment_used;
        if (issues_faced !== undefined) updateData.issues_faced = issues_faced;
        if (safety_incidents !== undefined) updateData.safety_incidents = safety_incidents;
        
        await dpr.update(updateData);
        
        res.status(200).json({
            success: true,
            message: 'Daily Progress Report updated successfully',
            data: {
                dpr: {
                    id: dpr.id,
                    date: dpr.date,
                    workDescription: dpr.work_description,
                    weather: dpr.weather,
                    workerCount: dpr.worker_count,
                    updatedAt: dpr.updated_at
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete DPR
 * DELETE /projects/:projectId/dpr/:dprId
 * Only author can delete their own DPR (or admin)
 */
const deleteDpr = async (req, res, next) => {
    try {
        const { id: projectId, dprId } = req.params;
        
        const dpr = await DailyReport.findOne({
            where: {
                id: dprId,
                project_id: projectId
            }
        });
        
        if (!dpr) {
            return res.status(404).json({
                success: false,
                message: 'Daily Progress Report not found'
            });
        }
        
        // Check authorization: Only author or admin can delete
        if (req.user.role !== 'admin' && dpr.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own daily reports'
            });
        }
        
        await dpr.destroy();
        
        res.status(200).json({
            success: true,
            message: 'Daily Progress Report deleted successfully',
            data: {
                deletedDprId: parseInt(dprId)
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createDpr,
    getProjectDprs,
    getDprById,
    updateDpr,
    deleteDpr
};

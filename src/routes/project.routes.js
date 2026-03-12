const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { 
    createProjectValidation, 
    updateProjectValidation, 
    paginationValidation,
    idParamValidation 
} = require('../middleware/validation.middleware');

/**
 * @route   POST /projects
 * @desc    Create a new project
 * @access  Private (Admin, Manager)
 */
router.post(
    '/', 
    authenticate, 
    authorize('admin', 'manager'),
    createProjectValidation, 
    projectController.createProject
);

/**
 * @route   GET /projects
 * @desc    Get all projects (with pagination and filters)
 * @access  Private
 */
router.get(
    '/', 
    authenticate, 
    paginationValidation, 
    projectController.getAllProjects
);

/**
 * @route   GET /projects/:id
 * @desc    Get single project by ID with DPRs
 * @access  Private
 */
router.get(
    '/:id', 
    authenticate, 
    idParamValidation, 
    projectController.getProjectById
);

/**
 * @route   PUT /projects/:id
 * @desc    Update project
 * @access  Private (Admin, Manager - own projects)
 */
router.put(
    '/:id', 
    authenticate, 
    authorize('admin', 'manager'),
    updateProjectValidation, 
    projectController.updateProject
);

/**
 * @route   DELETE /projects/:id
 * @desc    Delete project (cascades to DPRs)
 * @access  Private (Admin only)
 */
router.delete(
    '/:id', 
    authenticate, 
    authorize('admin'),
    idParamValidation, 
    projectController.deleteProject
);

module.exports = router;

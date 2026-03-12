const express = require('express');
const router = express.Router();
const dprController = require('../controllers/dpr.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { createDprValidation, getDprValidation } = require('../middleware/validation.middleware');

/**
 * @route   POST /projects/:id/dpr
 * @desc    Create a Daily Progress Report for a project
 * @access  Private (All authenticated users)
 */
router.post(
    '/:id/dpr', 
    authenticate, 
    createDprValidation, 
    dprController.createDpr
);

/**
 * @route   GET /projects/:id/dpr
 * @desc    Get all DPRs for a project (with filters)
 * @access  Private
 */
router.get(
    '/:id/dpr', 
    authenticate, 
    getDprValidation, 
    dprController.getProjectDprs
);

/**
 * @route   GET /projects/:id/dpr/:dprId
 * @desc    Get single DPR by ID
 * @access  Private
 */
router.get(
    '/:id/dpr/:dprId', 
    authenticate, 
    dprController.getDprById
);

/**
 * @route   PUT /projects/:id/dpr/:dprId
 * @desc    Update a DPR
 * @access  Private (Author or Admin)
 */
router.put(
    '/:id/dpr/:dprId', 
    authenticate, 
    dprController.updateDpr
);

/**
 * @route   DELETE /projects/:id/dpr/:dprId
 * @desc    Delete a DPR
 * @access  Private (Author or Admin)
 */
router.delete(
    '/:id/dpr/:dprId', 
    authenticate, 
    dprController.deleteDpr
);

module.exports = router;

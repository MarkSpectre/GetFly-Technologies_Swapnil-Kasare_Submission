const { body, param, query, validationResult } = require('express-validator');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }
    
    next();
};

/**
 * User Registration Validation Rules
 */
const registerValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address')
        .normalizeEmail(),
    
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
        .matches(/[a-zA-Z]/).withMessage('Password must contain at least one letter')
        .matches(/\d/).withMessage('Password must contain at least one number'),
    
    body('phone')
        .optional()
        .trim()
        .matches(/^[\d\s\-\+\(\)]*$/).withMessage('Please provide a valid phone number'),
    
    handleValidationErrors
];

/**
 * User Login Validation Rules
 */
const loginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email address'),
    
    body('password')
        .notEmpty().withMessage('Password is required'),
    
    handleValidationErrors
];

/**
 * Project Creation Validation Rules
 */
const createProjectValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Project name is required')
        .isLength({ min: 2, max: 200 }).withMessage('Project name must be between 2 and 200 characters'),
    
    body('description')
        .optional()
        .trim(),
    
    body('startDate')
        .notEmpty().withMessage('Start date is required')
        .isISO8601().withMessage('Start date must be a valid date (YYYY-MM-DD)'),
    
    body('endDate')
        .optional()
        .isISO8601().withMessage('End date must be a valid date (YYYY-MM-DD)'),
    
    body('budget')
        .optional()
        .isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
    
    body('location')
        .optional()
        .trim()
        .isLength({ max: 255 }).withMessage('Location must not exceed 255 characters'),
    
    body('status')
        .optional()
        .isIn(['planned', 'active', 'completed', 'on_hold', 'cancelled'])
        .withMessage('Status must be one of: planned, active, completed, on_hold, cancelled'),
    
    handleValidationErrors
];

/**
 * Project Update Validation Rules
 */
const updateProjectValidation = [
    param('id')
        .isInt({ min: 1 }).withMessage('Invalid project ID'),
    
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 200 }).withMessage('Project name must be between 2 and 200 characters'),
    
    body('description')
        .optional()
        .trim(),
    
    body('startDate')
        .optional()
        .isISO8601().withMessage('Start date must be a valid date (YYYY-MM-DD)'),
    
    body('endDate')
        .optional()
        .isISO8601().withMessage('End date must be a valid date (YYYY-MM-DD)'),
    
    body('budget')
        .optional()
        .isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
    
    body('location')
        .optional()
        .trim()
        .isLength({ max: 255 }).withMessage('Location must not exceed 255 characters'),
    
    body('status')
        .optional()
        .isIn(['planned', 'active', 'completed', 'on_hold', 'cancelled'])
        .withMessage('Status must be one of: planned, active, completed, on_hold, cancelled'),
    
    handleValidationErrors
];

/**
 * DPR Creation Validation Rules
 */
const createDprValidation = [
    param('id')
        .isInt({ min: 1 }).withMessage('Invalid project ID'),
    
    body('date')
        .notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date (YYYY-MM-DD)'),
    
    body('work_description')
        .trim()
        .notEmpty().withMessage('Work description is required'),
    
    body('weather')
        .optional()
        .isIn(['sunny', 'cloudy', 'rainy', 'stormy', 'windy', 'snowy', 'foggy', 'hot', 'cold', 'mild', 'other'])
        .withMessage('Invalid weather condition'),
    
    body('worker_count')
        .notEmpty().withMessage('Worker count is required')
        .isInt({ min: 0 }).withMessage('Worker count must be a non-negative integer'),
    
    body('materials_used')
        .optional()
        .trim(),
    
    body('equipment_used')
        .optional()
        .trim(),
    
    body('issues_faced')
        .optional()
        .trim(),
    
    body('safety_incidents')
        .optional()
        .trim(),
    
    handleValidationErrors
];

/**
 * DPR Query Validation Rules
 */
const getDprValidation = [
    param('id')
        .isInt({ min: 1 }).withMessage('Invalid project ID'),
    
    query('date')
        .optional()
        .isISO8601().withMessage('Date must be a valid date (YYYY-MM-DD)'),
    
    query('startDate')
        .optional()
        .isISO8601().withMessage('Start date must be a valid date (YYYY-MM-DD)'),
    
    query('endDate')
        .optional()
        .isISO8601().withMessage('End date must be a valid date (YYYY-MM-DD)'),
    
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    
    query('offset')
        .optional()
        .isInt({ min: 0 }).withMessage('Offset must be a non-negative integer'),
    
    handleValidationErrors
];

/**
 * Pagination Validation Rules
 */
const paginationValidation = [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    
    query('offset')
        .optional()
        .isInt({ min: 0 }).withMessage('Offset must be a non-negative integer'),
    
    query('status')
        .optional()
        .isIn(['planned', 'active', 'completed', 'on_hold', 'cancelled'])
        .withMessage('Status must be one of: planned, active, completed, on_hold, cancelled'),
    
    handleValidationErrors
];

/**
 * ID Parameter Validation
 */
const idParamValidation = [
    param('id')
        .isInt({ min: 1 }).withMessage('Invalid ID parameter'),
    
    handleValidationErrors
];

module.exports = {
    handleValidationErrors,
    registerValidation,
    loginValidation,
    createProjectValidation,
    updateProjectValidation,
    createDprValidation,
    getDprValidation,
    paginationValidation,
    idParamValidation
};

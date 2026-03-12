const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Generate JWT Token
 * @param {number} userId - User ID
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

/**
 * Register a new user
 * POST /auth/register
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, phone, role } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email address already registered'
            });
        }
        
        // Determine role (only admin can create admin/manager accounts)
        let userRole = 'worker'; // Default role
        
        if (role && ['admin', 'manager'].includes(role)) {
            // Only existing admin can assign admin/manager roles
            if (req.user && req.user.role === 'admin') {
                userRole = role;
            } else {
                // For public registration, default to worker
                userRole = 'worker';
            }
        } else if (role === 'worker') {
            userRole = 'worker';
        }
        
        // Create user
        const user = await User.create({
            name,
            email,
            password_hash: password, // Will be hashed by model hook
            phone,
            role: userRole
        });
        
        // Generate token
        const token = generateToken(user.id);
        
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                userId: user.id,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    createdAt: user.created_at
                },
                token
            }
        });
    } catch (error) {
        // Handle Sequelize validation errors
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
 * Login user
 * POST /auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        
        // Find user by email
        const user = await User.findOne({ where: { email } });
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Check if account is active
        if (!user.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }
        
        // Verify password
        const isPasswordValid = await user.comparePassword(password);
        
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Generate token
        const token = generateToken(user.id);
        
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    createdAt: user.created_at
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 * GET /auth/profile
 */
const getProfile = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    phone: req.user.phone,
                    role: req.user.role,
                    isActive: req.user.is_active,
                    createdAt: req.user.created_at,
                    updatedAt: req.user.updated_at
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update user profile
 * PUT /auth/profile
 */
const updateProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body;
        
        // Update allowed fields only
        const updateData = {};
        if (name) updateData.name = name;
        if (phone !== undefined) updateData.phone = phone;
        
        await req.user.update(updateData);
        
        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    phone: req.user.phone,
                    role: req.user.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Change password
 * PUT /auth/change-password
 */
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        // Verify current password
        const isPasswordValid = await req.user.comparePassword(currentPassword);
        
        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }
        
        // Update password
        req.user.password_hash = newPassword;
        await req.user.save();
        
        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    changePassword
};

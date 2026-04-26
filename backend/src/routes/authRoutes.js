/**
 * SEMS — Auth Routes
 */

const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['user', 'admin', 'responder']).withMessage('Invalid role'),
    body('responderRole').optional().isIn(['Police', 'Fire', 'Medical']).withMessage('Invalid responder role'),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// GET /api/auth/me — Get logged-in user profile
router.get('/me', protect, getMe);

// PUT /api/auth/me — Update profile
router.put('/me', protect, updateProfile);

module.exports = router;

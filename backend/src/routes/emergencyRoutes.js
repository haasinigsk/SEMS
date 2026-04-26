/**
 * SEMS — Emergency Routes (User-facing)
 */

const express = require('express');
const { body } = require('express-validator');
const {
  createEmergency,
  uploadMedia,
  getEmergencyStatus,
  getMyEmergencyHistory,
} = require('../controllers/emergencyController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes below require authentication
router.use(protect);

// POST /api/emergencies — Create SOS alert
router.post(
  '/',
  authorize('user'),
  [
    body('type').isIn(['Fire', 'Medical', 'Accident', 'Crime', 'Disaster', 'Other']).withMessage('Invalid emergency type'),
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
  ],
  validate,
  createEmergency
);

// GET /api/emergencies/my-history — User's emergency history
router.get('/my-history', authorize('user'), getMyEmergencyHistory);

// POST /api/emergencies/:id/media — Upload media to an emergency
router.post('/:id/media', authorize('user'), upload.single('media'), uploadMedia);

// GET /api/emergencies/:id — Get emergency status (any authenticated user)
router.get('/:id', getEmergencyStatus);

module.exports = router;

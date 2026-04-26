/**
 * SEMS — Responder Routes
 */

const express = require('express');
const { body } = require('express-validator');
const {
  getAssignedEmergencies,
  acceptEmergency,
  rejectEmergency,
  updateEmergencyStatus,
  updateLocation,
} = require('../controllers/responderController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// All responder routes require auth + responder role
router.use(protect, authorize('responder'));

// GET /api/responder/emergencies — View assigned emergencies
router.get('/emergencies', getAssignedEmergencies);

// PUT /api/responder/emergencies/:id/accept — Accept assignment
router.put('/emergencies/:id/accept', acceptEmergency);

// PUT /api/responder/emergencies/:id/reject — Reject assignment
router.put('/emergencies/:id/reject', rejectEmergency);

// PUT /api/responder/emergencies/:id/status — Update status
router.put(
  '/emergencies/:id/status',
  [body('status').isIn(['En Route', 'On Site', 'Resolved']).withMessage('Invalid status')],
  validate,
  updateEmergencyStatus
);

// PUT /api/responder/location — Update current location
router.put(
  '/location',
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
  ],
  validate,
  updateLocation
);

module.exports = router;

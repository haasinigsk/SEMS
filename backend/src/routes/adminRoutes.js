/**
 * SEMS — Admin Routes
 */

const express = require('express');
const {
  getAllEmergencies,
  assignResponder,
  updatePriority,
  getAnalytics,
  getEmergencyLogs,
  getAllResponders,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

// GET /api/admin/emergencies — List all emergencies (with filters)
router.get('/emergencies', getAllEmergencies);

// PUT /api/admin/emergencies/:id/assign — Assign responder
router.put('/emergencies/:id/assign', assignResponder);

// PUT /api/admin/emergencies/:id/priority — Update priority
router.put('/emergencies/:id/priority', updatePriority);

// GET /api/admin/emergencies/:id/logs — Get emergency audit logs
router.get('/emergencies/:id/logs', getEmergencyLogs);

// GET /api/admin/analytics — Dashboard analytics
router.get('/analytics', getAnalytics);

// GET /api/admin/responders — List all responders
router.get('/responders', getAllResponders);

module.exports = router;

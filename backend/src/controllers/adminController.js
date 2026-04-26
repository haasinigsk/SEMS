/**
 * SEMS — Admin Controller
 * 
 * Emergency management, responder assignment, and analytics for Admin role.
 */

const Emergency = require('../models/Emergency');
const Responder = require('../models/Responder');
const Log = require('../models/Log');
const ErrorResponse = require('../utils/errorResponse');
const createLog = require('../utils/createLog');
const { getIO } = require('../socket/socketHandler');

// @desc Get all emergencies with filtering
// @route GET /api/admin/emergencies
const getAllEmergencies = async (req, res, next) => {
  try {
    const { status, type, priority, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;

    const emergencies = await Emergency.find(filter)
      .populate('userId', 'name email phone')
      .populate('assignedResponder', 'name role phone availability')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Emergency.countDocuments(filter);

    res.status(200).json({
      success: true, count: emergencies.length, total,
      page: parseInt(page), pages: Math.ceil(total / limit),
      data: { emergencies },
    });
  } catch (error) { next(error); }
};

// @desc Assign responder to emergency
// @route PUT /api/admin/emergencies/:id/assign
const assignResponder = async (req, res, next) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return next(new ErrorResponse('Emergency not found', 404));
    if (emergency.status === 'Resolved') return next(new ErrorResponse('Cannot assign to resolved emergency', 400));

    const { responderId } = req.body;
    let responder;

    if (responderId) {
      responder = await Responder.findById(responderId);
      if (!responder) return next(new ErrorResponse('Responder not found', 404));
      if (!responder.availability) return next(new ErrorResponse('Responder unavailable', 400));
    } else {
      // Auto-assign logic based on emergency type
      let requiredRole = null;
      if (emergency.type === 'Fire') requiredRole = 'Fire';
      else if (emergency.type === 'Medical') requiredRole = 'Medical';
      else if (emergency.type === 'Accident') requiredRole = 'Medical';
      else if (emergency.type === 'Crime') requiredRole = 'Police';
      
      const query = { availability: true };
      if (requiredRole) query.role = requiredRole;

      responder = await Responder.findOne(query);
      
      // Fallback: If specific role is not available, just find ANY available responder
      if (!responder && requiredRole) {
         responder = await Responder.findOne({ availability: true });
      }

      if (!responder) return next(new ErrorResponse(`No available responders found`, 404));
    }

    emergency.assignedResponder = responder._id;
    emergency.status = 'Assigned';
    await emergency.save();

    responder.availability = false;
    await responder.save();

    await createLog(emergency._id, 'Responder assigned', req.user.id, `Assigned to: ${responder.name} (${responder.role})`);

    const io = getIO();
    io.to(`responder-${responder.userId.toString()}`).emit('assignment', {
      message: `New ${emergency.type} emergency assigned`,
      emergency: await Emergency.findById(emergency._id).populate('userId', 'name email phone'),
    });
    io.to('admins').emit('emergency-updated', { message: `Assigned to ${responder.name}`, emergency });

    res.status(200).json({
      success: true,
      message: `Assigned to ${responder.name} (${responder.role})`,
      data: { emergency, responder },
    });
  } catch (error) { next(error); }
};

// @desc Update emergency priority
// @route PUT /api/admin/emergencies/:id/priority
const updatePriority = async (req, res, next) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(
      req.params.id, { priority: req.body.priority }, { new: true, runValidators: true }
    );
    if (!emergency) return next(new ErrorResponse('Emergency not found', 404));
    await createLog(emergency._id, 'Priority updated', req.user.id, `Set to: ${req.body.priority}`);
    res.status(200).json({ success: true, data: { emergency } });
  } catch (error) { next(error); }
};

// @desc Get analytics summary
// @route GET /api/admin/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const [statusCounts, typeCounts, priorityCounts] = await Promise.all([
      Emergency.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Emergency.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
      Emergency.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    ]);

    const totalEmergencies = await Emergency.countDocuments();
    const activeEmergencies = await Emergency.countDocuments({ status: { $ne: 'Resolved' } });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayCount = await Emergency.countDocuments({ createdAt: { $gte: today } });

    const availableResponders = await Responder.countDocuments({ availability: true });
    const totalResponders = await Responder.countDocuments();

    const recentEmergencies = await Emergency.find()
      .populate('userId', 'name').sort({ createdAt: -1 }).limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalEmergencies, activeEmergencies, todayCount,
        responders: { available: availableResponders, total: totalResponders },
        statusBreakdown: statusCounts, typeBreakdown: typeCounts,
        priorityBreakdown: priorityCounts, recentEmergencies,
      },
    });
  } catch (error) { next(error); }
};

// @desc Get logs for an emergency
// @route GET /api/admin/emergencies/:id/logs
const getEmergencyLogs = async (req, res, next) => {
  try {
    const logs = await Log.find({ emergencyId: req.params.id })
      .populate('performedBy', 'name role').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: logs.length, data: { logs } });
  } catch (error) { next(error); }
};

// @desc Get all responders
// @route GET /api/admin/responders
const getAllResponders = async (req, res, next) => {
  try {
    const { availability, role } = req.query;
    const filter = {};
    if (availability !== undefined) filter.availability = availability === 'true';
    if (role) filter.role = role;
    const responders = await Responder.find(filter).populate('userId', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: responders.length, data: { responders } });
  } catch (error) { next(error); }
};

module.exports = { getAllEmergencies, assignResponder, updatePriority, getAnalytics, getEmergencyLogs, getAllResponders };

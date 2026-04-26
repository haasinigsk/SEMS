/**
 * SEMS — Responder Controller
 * 
 * Handles responder-specific operations: viewing assigned emergencies,
 * accepting/rejecting cases, updating status, and location.
 */

const Emergency = require('../models/Emergency');
const Responder = require('../models/Responder');
const ErrorResponse = require('../utils/errorResponse');
const createLog = require('../utils/createLog');
const { getIO } = require('../socket/socketHandler');

// @desc Get emergencies assigned to the logged-in responder
// @route GET /api/responder/emergencies
const getAssignedEmergencies = async (req, res, next) => {
  try {
    const responder = await Responder.findOne({ userId: req.user.id });
    if (!responder) return next(new ErrorResponse('Responder profile not found', 404));

    const { status } = req.query;
    const filter = { assignedResponder: responder._id };
    if (status) filter.status = status;

    const emergencies = await Emergency.find(filter)
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: emergencies.length, data: { emergencies } });
  } catch (error) { next(error); }
};

// @desc Accept an assigned emergency
// @route PUT /api/responder/emergencies/:id/accept
const acceptEmergency = async (req, res, next) => {
  try {
    const responder = await Responder.findOne({ userId: req.user.id });
    if (!responder) return next(new ErrorResponse('Responder profile not found', 404));

    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return next(new ErrorResponse('Emergency not found', 404));

    if (emergency.assignedResponder.toString() !== responder._id.toString()) {
      return next(new ErrorResponse('This emergency is not assigned to you', 403));
    }

    emergency.status = 'En Route';
    await emergency.save();

    await createLog(emergency._id, 'Emergency accepted', req.user.id, `Responder ${responder.name} accepted and is en route`);

    const io = getIO();
    io.to('admins').emit('emergency-updated', { message: `${responder.name} accepted & en route`, emergency });
    io.to(`user-${emergency.userId.toString()}`).emit('status-update', {
      message: 'A responder is on the way!', emergencyId: emergency._id, status: 'En Route',
    });

    res.status(200).json({ success: true, message: 'Emergency accepted — status set to En Route', data: { emergency } });
  } catch (error) { next(error); }
};

// @desc Reject an assigned emergency
// @route PUT /api/responder/emergencies/:id/reject
const rejectEmergency = async (req, res, next) => {
  try {
    const responder = await Responder.findOne({ userId: req.user.id });
    if (!responder) return next(new ErrorResponse('Responder profile not found', 404));

    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return next(new ErrorResponse('Emergency not found', 404));

    if (emergency.assignedResponder.toString() !== responder._id.toString()) {
      return next(new ErrorResponse('This emergency is not assigned to you', 403));
    }

    // Unassign responder, revert to Pending
    emergency.assignedResponder = null;
    emergency.status = 'Pending';
    await emergency.save();

    // Make responder available again
    responder.availability = true;
    await responder.save();

    await createLog(emergency._id, 'Emergency rejected', req.user.id, `Responder ${responder.name} rejected the assignment`);

    const io = getIO();
    io.to('admins').emit('emergency-updated', { message: `${responder.name} rejected — needs reassignment`, emergency });

    res.status(200).json({ success: true, message: 'Emergency rejected — awaiting reassignment', data: { emergency } });
  } catch (error) { next(error); }
};

// @desc Update emergency status (En Route → On Site → Resolved)
// @route PUT /api/responder/emergencies/:id/status
const updateEmergencyStatus = async (req, res, next) => {
  try {
    const { status, report } = req.body;
    const validStatuses = ['En Route', 'On Site', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return next(new ErrorResponse(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400));
    }

    const responder = await Responder.findOne({ userId: req.user.id });
    if (!responder) return next(new ErrorResponse('Responder profile not found', 404));

    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return next(new ErrorResponse('Emergency not found', 404));

    if (emergency.assignedResponder.toString() !== responder._id.toString()) {
      return next(new ErrorResponse('This emergency is not assigned to you', 403));
    }

    emergency.status = status;
    if (status === 'Resolved') {
      emergency.resolvedAt = new Date();
      responder.availability = true;
      await responder.save();
      
      if (report) {
        emergency.description = emergency.description 
          ? `${emergency.description}\n\n[Completion Report]: ${report}` 
          : `[Completion Report]: ${report}`;
      }
    }
    await emergency.save();

    await createLog(emergency._id, `Status updated to ${status}`, req.user.id, `By: ${responder.name}`);

    const io = getIO();
    io.to('admins').emit('emergency-updated', { message: `Status: ${status}`, emergency });
    io.to(`user-${emergency.userId.toString()}`).emit('status-update', {
      message: `Emergency status updated to: ${status}`, emergencyId: emergency._id, status,
    });

    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: { emergency } });
  } catch (error) { next(error); }
};

// @desc Update responder's current location
// @route PUT /api/responder/location
const updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;
    const responder = await Responder.findOneAndUpdate(
      { userId: req.user.id },
      { currentLocation: { latitude, longitude } },
      { new: true }
    );
    if (!responder) return next(new ErrorResponse('Responder profile not found', 404));
    res.status(200).json({ success: true, data: { currentLocation: responder.currentLocation } });
  } catch (error) { next(error); }
};

module.exports = { getAssignedEmergencies, acceptEmergency, rejectEmergency, updateEmergencyStatus, updateLocation };

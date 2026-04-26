/**
 * SEMS — Emergency Controller
 * 
 * Handles SOS alert creation, media upload, status checks,
 * and emergency history for the User role.
 */

const Emergency = require('../models/Emergency');
const ErrorResponse = require('../utils/errorResponse');
const createLog = require('../utils/createLog');
const { getIO } = require('../socket/socketHandler');

/**
 * @desc    Create a new SOS emergency alert
 * @route   POST /api/emergencies
 * @access  Private (User)
 */
const createEmergency = async (req, res, next) => {
  try {
    const { type, description, latitude, longitude, address } = req.body;

    // Auto-classify priority based on emergency type
    let autoPriority = 'Medium';
    if (type === 'Fire' || type === 'Disaster') autoPriority = 'Critical';
    else if (type === 'Crime' || type === 'Medical') autoPriority = 'High';
    else if (type === 'Accident') autoPriority = 'Medium';
    else if (type === 'Other') autoPriority = 'Low';

    const emergency = await Emergency.create({
      userId: req.user.id,
      type,
      priority: autoPriority,
      description,
      location: {
        latitude,
        longitude,
        address,
      },
    });

    // Create audit log
    await createLog(
      emergency._id,
      'Emergency created',
      req.user.id,
      `Type: ${type} | Location: ${latitude}, ${longitude}`
    );

    // Emit real-time SOS alert to all admin clients
    const io = getIO();
    const populatedEmergency = await Emergency.findById(emergency._id)
      .populate('userId', 'name email phone');

    io.to('admins').emit('new-emergency', {
      message: `🚨 New ${type} emergency alert!`,
      emergency: populatedEmergency,
    });

    res.status(201).json({
      success: true,
      message: 'SOS alert sent successfully',
      data: { emergency },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload media (image/video/audio) to an existing emergency
 * @route   POST /api/emergencies/:id/media
 * @access  Private (User — own emergency only)
 */
const uploadMedia = async (req, res, next) => {
  try {
    const emergency = await Emergency.findById(req.params.id);

    if (!emergency) {
      return next(new ErrorResponse('Emergency not found', 404));
    }

    // Ensure the user owns this emergency
    if (emergency.userId.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to upload to this emergency', 403));
    }

    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }

    // Determine media type from mimetype
    let mediaType = 'image';
    if (req.file.mimetype.startsWith('video')) mediaType = 'video';
    if (req.file.mimetype.startsWith('audio')) mediaType = 'audio';

    // Add media entry to the emergency
    emergency.media.push({
      url: `/uploads/${req.file.filename}`,
      type: mediaType,
    });

    await emergency.save();

    await createLog(
      emergency._id,
      'Media uploaded',
      req.user.id,
      `File: ${req.file.filename} | Type: ${mediaType}`
    );

    res.status(200).json({
      success: true,
      message: 'Media uploaded successfully',
      data: {
        media: emergency.media[emergency.media.length - 1],
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get status of a specific emergency
 * @route   GET /api/emergencies/:id
 * @access  Private (User — own emergency)
 */
const getEmergencyStatus = async (req, res, next) => {
  try {
    const emergency = await Emergency.findById(req.params.id)
      .populate('assignedResponder', 'name role phone currentLocation')
      .populate('userId', 'name email phone');

    if (!emergency) {
      return next(new ErrorResponse('Emergency not found', 404));
    }

    // Users can only view their own emergencies
    if (
      req.user.role === 'user' &&
      emergency.userId._id.toString() !== req.user.id
    ) {
      return next(new ErrorResponse('Not authorized to view this emergency', 403));
    }

    res.status(200).json({
      success: true,
      data: { emergency },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get emergency history for the logged-in user
 * @route   GET /api/emergencies/my-history
 * @access  Private (User)
 */
const getMyEmergencyHistory = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = { userId: req.user.id };
    if (status) filter.status = status;
    if (type) filter.type = type;

    const emergencies = await Emergency.find(filter)
      .populate('assignedResponder', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Emergency.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: emergencies.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: { emergencies },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEmergency,
  uploadMedia,
  getEmergencyStatus,
  getMyEmergencyHistory,
};

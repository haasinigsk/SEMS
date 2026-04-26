/**
 * SEMS — Emergency Model
 * 
 * Represents an emergency / SOS alert raised by a user.
 * Tracks type, location, status lifecycle, priority,
 * assigned responder, and any attached media files.
 */

const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema(
  {
    // The user who created this emergency
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },

    // Type of emergency
    type: {
      type: String,
      enum: ['Fire', 'Medical', 'Accident', 'Crime', 'Disaster', 'Other'],
      required: [true, 'Emergency type is required'],
    },

    // Description of the emergency (optional)
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },

    // GPS location where the emergency occurred
    location: {
      latitude: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: -180,
        max: 180,
      },
      address: {
        type: String, // Optional reverse-geocoded address
      },
    },

    // Current status of the emergency
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'En Route', 'On Site', 'Resolved'],
      default: 'Pending',
    },

    // Priority level (can be set by admin)
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },

    // Assigned responder (populated when admin assigns)
    assignedResponder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Responder',
      default: null,
    },

    // Media attachments (images, videos, audio)
    media: [
      {
        url: { type: String },           // File path / URL
        type: { type: String },           // 'image', 'video', 'audio'
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    // Timestamp when the emergency was resolved
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // createdAt = when SOS was triggered
  }
);

// Index for efficient status filtering
emergencySchema.index({ status: 1 });
emergencySchema.index({ userId: 1 });
emergencySchema.index({ assignedResponder: 1 });
emergencySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Emergency', emergencySchema);

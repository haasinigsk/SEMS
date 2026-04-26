/**
 * SEMS — Log Model
 * 
 * Audit trail for every action taken on an emergency.
 * Captures who did what, when, on which emergency.
 */

const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    // The emergency this log entry belongs to
    emergencyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Emergency',
      required: [true, 'Emergency ID is required'],
    },

    // The action that was performed
    action: {
      type: String,
      required: [true, 'Action description is required'],
      trim: true,
      maxlength: [500, 'Action description cannot exceed 500 characters'],
    },

    // Who performed the action (optional — system actions may not have a user)
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Additional details about the action
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true, // createdAt serves as the action timestamp
  }
);

// Index for querying logs by emergency
logSchema.index({ emergencyId: 1, createdAt: -1 });

module.exports = mongoose.model('Log', logSchema);

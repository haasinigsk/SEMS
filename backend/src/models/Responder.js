/**
 * SEMS — Responder Model
 * 
 * Represents emergency responders (Police, Fire, Medical).
 * Tracks their availability, current location, and
 * links back to their user account.
 */

const mongoose = require('mongoose');

const responderSchema = new mongoose.Schema(
  {
    // Link to the User account (role must be 'responder')
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },

    // Responder's display name
    name: {
      type: String,
      required: [true, 'Responder name is required'],
      trim: true,
    },

    // Type of responder
    role: {
      type: String,
      enum: ['Police', 'Fire', 'Medical'],
      required: [true, 'Responder role is required'],
    },

    // Whether the responder is currently available for assignment
    availability: {
      type: Boolean,
      default: true,
    },

    // Responder's current GPS location (updated periodically)
    currentLocation: {
      latitude: {
        type: Number,
        default: 0,
      },
      longitude: {
        type: Number,
        default: 0,
      },
    },

    // Contact phone number
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding available responders quickly
responderSchema.index({ availability: 1, role: 1 });

module.exports = mongoose.model('Responder', responderSchema);

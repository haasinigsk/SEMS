/**
 * SEMS — Log Helper
 * 
 * Creates a log entry in the database for audit trailing.
 * Used across controllers to record every action on an emergency.
 */

const Log = require('../models/Log');

/**
 * Create a log entry
 * @param {String} emergencyId - The emergency this action relates to
 * @param {String} action      - Short description of the action
 * @param {String} performedBy - User ID who performed the action (optional)
 * @param {String} details     - Additional details (optional)
 */
const createLog = async (emergencyId, action, performedBy = null, details = '') => {
  try {
    await Log.create({
      emergencyId,
      action,
      performedBy,
      details,
    });
  } catch (error) {
    // Log creation failure should not break the main flow
    console.error(`⚠️  Failed to create log: ${error.message}`);
  }
};

module.exports = createLog;

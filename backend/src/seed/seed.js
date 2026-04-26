/**
 * SEMS — Database Seeder
 * 
 * Populates the database with sample data for testing:
 * - 1 Admin user
 * - 2 Responders (Police, Medical)
 * - 2 Regular users
 * - 3 Sample emergencies
 * 
 * Usage:
 *   node src/seed/seed.js          — Seed the database
 *   node src/seed/seed.js --clear  — Clear all data
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: require('path').join(__dirname, '..', '..', '.env') });

const User = require('../models/User');
const Responder = require('../models/Responder');
const Emergency = require('../models/Emergency');
const Log = require('../models/Log');

const seedData = async () => {
  try {
    console.log('✅ Started seeding memory database...');

    // Clear existing data
    await User.deleteMany();
    await Responder.deleteMany();
    await Emergency.deleteMany();
    await Log.deleteMany();
    console.log('🗑️  Cleared existing data');

    if (process.argv[2] === '--clear') {
      console.log('✅ Database cleared successfully');
      process.exit(0);
    }

    // ---- Create Users ----
    const admin = await User.create({
      name: 'Control Room Admin',
      email: 'admin@sems.com',
      password: 'admin123',
      phone: '+1-555-0100',
      role: 'admin',
    });

    const respUser1 = await User.create({
      name: 'Officer John Doe',
      email: 'police@sems.com',
      password: 'responder123',
      phone: '+1-555-0201',
      role: 'responder',
    });

    const respUser2 = await User.create({
      name: 'Paramedic Jane Smith',
      email: 'medical@sems.com',
      password: 'responder123',
      phone: '+1-555-0202',
      role: 'responder',
    });

    const user1 = await User.create({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'user123',
      phone: '+1-555-0301',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Bob Williams',
      email: 'bob@example.com',
      password: 'user123',
      phone: '+1-555-0302',
      role: 'user',
    });

    console.log('👤 Users created');

    // ---- Create Responder Profiles ----
    const responder1 = await Responder.create({
      userId: respUser1._id,
      name: 'Officer John Doe',
      role: 'Police',
      phone: '+1-555-0201',
      availability: true,
      currentLocation: { latitude: 40.7128, longitude: -74.006 },
    });

    const responder2 = await Responder.create({
      userId: respUser2._id,
      name: 'Paramedic Jane Smith',
      role: 'Medical',
      phone: '+1-555-0202',
      availability: true,
      currentLocation: { latitude: 40.7580, longitude: -73.9855 },
    });

    console.log('🚔 Responder profiles created');

    // ---- Create Sample Emergencies ----
    const emergency1 = await Emergency.create({
      userId: user1._id,
      type: 'Medical',
      description: 'Person collapsed on the sidewalk, not breathing',
      location: { latitude: 40.7489, longitude: -73.9680, address: '350 5th Ave, New York' },
      status: 'Pending',
      priority: 'Critical',
    });

    const emergency2 = await Emergency.create({
      userId: user2._id,
      type: 'Fire',
      description: 'Smoke visible from building 3rd floor',
      location: { latitude: 40.7614, longitude: -73.9776, address: '30 Rockefeller Plaza, New York' },
      status: 'Assigned',
      priority: 'High',
      assignedResponder: responder1._id,
    });

    const emergency3 = await Emergency.create({
      userId: user1._id,
      type: 'Crime',
      description: 'Attempted break-in at residence',
      location: { latitude: 40.7282, longitude: -73.7949, address: '123 Main St, Queens' },
      status: 'Resolved',
      priority: 'Medium',
      resolvedAt: new Date(),
    });

    console.log('🚨 Sample emergencies created');

    // ---- Create Logs ----
    await Log.create([
      { emergencyId: emergency1._id, action: 'Emergency created', performedBy: user1._id, details: 'Medical emergency reported' },
      { emergencyId: emergency2._id, action: 'Emergency created', performedBy: user2._id, details: 'Fire emergency reported' },
      { emergencyId: emergency2._id, action: 'Responder assigned', performedBy: admin._id, details: 'Assigned to Officer John Doe' },
      { emergencyId: emergency3._id, action: 'Emergency created', performedBy: user1._id, details: 'Crime reported' },
      { emergencyId: emergency3._id, action: 'Status updated to Resolved', performedBy: admin._id, details: 'Case closed' },
    ]);

    console.log('📋 Audit logs created');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Test Accounts:');
    console.log('─────────────────────────────────────');
    console.log('Admin:     admin@sems.com     / admin123');
    console.log('Police:    police@sems.com    / responder123');
    console.log('Medical:   medical@sems.com   / responder123');
    console.log('User 1:    alice@example.com  / user123');
    console.log('User 2:    bob@example.com    / user123');
    console.log('─────────────────────────────────────\n');
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
  }
};

module.exports = { seedData };

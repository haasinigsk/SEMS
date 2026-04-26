/**
 * SEMS — Server Entry Point
 * 
 * Loads environment variables, connects to MongoDB,
 * and starts the Express + Socket.io server.
 */

const http = require('http');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const app = require('./src/app');
const { initSocket } = require('./src/socket/socketHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB (Memory Server) and Seed Data
connectDB().then(async () => {
  const { seedData } = require('./src/seed/seed');
  await seedData();
});

// Create HTTP server (needed for Socket.io)
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`\n🚀 SEMS Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`   API:    http://localhost:${PORT}/api`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

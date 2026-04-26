# SEMS Backend — Safety and Emergency Management System

A modular, scalable REST API + real-time backend for emergency response coordination.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Real-time**: Socket.io
- **Auth**: JWT + bcrypt

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit `.env` with your MongoDB URI:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sems
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### 3. Seed the database (optional)
```bash
node src/seed/seed.js
```

### 4. Start the server
```bash
npm run dev    # Development (nodemon)
npm start      # Production
```

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login & get JWT |
| GET | `/me` | Private | Get profile |
| PUT | `/me` | Private | Update profile |

### Emergencies (`/api/emergencies`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | User | Create SOS alert |
| GET | `/my-history` | User | View own history |
| POST | `/:id/media` | User | Upload media |
| GET | `/:id` | All | Get emergency details |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/emergencies` | Admin | List all (with filters) |
| PUT | `/emergencies/:id/assign` | Admin | Assign responder |
| PUT | `/emergencies/:id/priority` | Admin | Update priority |
| GET | `/emergencies/:id/logs` | Admin | View audit logs |
| GET | `/analytics` | Admin | Dashboard analytics |
| GET | `/responders` | Admin | List responders |

### Responder (`/api/responder`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/emergencies` | Responder | View assigned cases |
| PUT | `/emergencies/:id/accept` | Responder | Accept assignment |
| PUT | `/emergencies/:id/reject` | Responder | Reject assignment |
| PUT | `/emergencies/:id/status` | Responder | Update status |
| PUT | `/location` | Responder | Update GPS location |

## Socket.io Events

### Client → Server
| Event | Description |
|-------|-------------|
| `location-update` | Responder sends live GPS |
| `send-message` | Send message to a room |

### Server → Client
| Event | Room | Description |
|-------|------|-------------|
| `new-emergency` | `admins` | New SOS alert created |
| `emergency-updated` | `admins` | Status/assignment changed |
| `assignment` | `responder-{userId}` | New case assigned |
| `status-update` | `user-{userId}` | Emergency status changed |
| `responder-location` | `admins` | Live responder GPS |

### Connection
```js
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

## Folder Structure
```
backend/
├── server.js                    # Entry point
├── src/
│   ├── app.js                   # Express app setup
│   ├── config/db.js             # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Emergency.js         # Emergency schema
│   │   ├── Responder.js         # Responder schema
│   │   └── Log.js               # Audit log schema
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── emergencyController.js
│   │   ├── adminController.js
│   │   └── responderController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── emergencyRoutes.js
│   │   ├── adminRoutes.js
│   │   └── responderRoutes.js
│   ├── middleware/
│   │   ├── auth.js              # JWT + role auth
│   │   ├── errorHandler.js      # Global error handler
│   │   ├── validate.js          # Input validation
│   │   └── upload.js            # Multer file upload
│   ├── socket/
│   │   └── socketHandler.js     # Socket.io setup
│   ├── utils/
│   │   ├── errorResponse.js     # Custom error class
│   │   └── createLog.js         # Audit log helper
│   └── seed/
│       └── seed.js              # Database seeder
├── uploads/                     # Media uploads directory
├── .env                         # Environment variables
└── package.json
```

## Test Accounts (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sems.com | admin123 |
| Police | police@sems.com | responder123 |
| Medical | medical@sems.com | responder123 |
| User | alice@example.com | user123 |
| User | bob@example.com | user123 |

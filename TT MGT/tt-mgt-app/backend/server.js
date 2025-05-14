const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { initializeSocket } = require('./utils/socketManager');

// Import database connection
const { connectDB, retryConnection, mongoConnection, mongoose } = require('./config/db');

// Load environment variables
dotenv.config({ path: __dirname + '/.env' });
console.log('JWT_SECRET:', process.env.JWT_SECRET);

// Create Express app
const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);

  // Log request body for POST and PUT requests
  if ((req.method === 'POST' || req.method === 'PUT') && req.body) {
    console.log('Request body:', JSON.stringify(req.body));
  }

  // Capture the original send method
  const originalSend = res.send;

  // Override the send method
  res.send = function(body) {
    // Log the response body
    console.log('Response:', body);

    // Call the original send method
    return originalSend.call(this, body);
  };

  next();
});

// Connect to MongoDB
console.log('Connecting to MongoDB...');

// Routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/halls', require('./routes/hallRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/student-auth', require('./routes/studentAuthRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/staff-auth', require('./routes/staffAuthRoutes'));
app.use('/api/course-assignments', require('./routes/courseAssignmentRoutes'));
app.use('/api/course-modules', require('./routes/courseModuleRoutes'));
app.use('/api/timetables', require('./routes/timetableRoutes'));
app.use('/api/timetable-conflicts', require('./routes/timetableConflictRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/timetable-operations', require('./routes/timetableOperationsRoutes'));
app.use('/api/oneoff-events', require('./routes/oneOffEventRoutes'));

// Default route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handler middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Start server
const PORT = process.env.PORT || 5000;

// Start the server with MongoDB connection
const startServer = async () => {
  // Try to connect to MongoDB with retries
  const connected = await retryConnection(5, 5000);

  if (!connected) {
    console.error('Failed to connect to MongoDB after multiple attempts. Exiting...');
    process.exit(1);
  }

  // Initialize Socket.IO
  initializeSocket(server);

  // Start the server only after successful MongoDB connection
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

// Start the server
startServer();

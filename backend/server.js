const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const http = require('http');
const socketio = require('socket.io');
const mongoSanitize = require('express-mongo-sanitize');

// Load environment variables
dotenv.config();

// Import configs
const connectDB = require('./config/db');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const freelancerRoutes = require('./routes/freelancerRoutes');
const clientRoutes = require('./routes/clientRoutes');
const chatRoutes = require('./routes/chatRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const milestoneRoutes = require('./routes/milestoneRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketio(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// ✅ Security Middleware
app.use(helmet());
app.use(mongoSanitize());

// ✅ CORS Configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ✅ Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ✅ Rate Limiting
app.use('/api/auth', rateLimiter.authLimiter);

// ✅ Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running', timestamp: new Date() });
});

// ✅ API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/freelancers', freelancerRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

// ✅ Favicon route: avoid unnecessary 404 noise
app.get('/favicon.ico', (req, res) => res.sendStatus(204));

// ✅ Socket.io Event Handling
io.on('connection', (socket) => {
  console.log(`New user connected: ${socket.id}`);

  socket.on('join_chat', (conversationId) => {
    socket.join(`chat_${conversationId}`);
    console.log(`User ${socket.id} joined conversation: ${conversationId}`);
  });

  socket.on('send_message', (data) => {
    io.to(`chat_${data.conversationId}`).emit('receive_message', data);
  });

  socket.on('typing', (data) => {
    socket.broadcast.to(`chat_${data.conversationId}`).emit('user_typing', {
      userId: data.userId,
      conversationId: data.conversationId,
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Attach io to app for use in controllers
app.set('io', io);

// ✅ 404 Handler
app.use(errorHandler.notFound);

// ✅ Global Error Handler (must be last)
app.use(errorHandler.errorHandler);

// ✅ Database Connection & Server Start
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    server.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║         🚀 SkillSphere Backend Server Started 🚀          ║
╚════════════════════════════════════════════════════════════╝

⚙️  Environment: ${NODE_ENV}
🌐 Server URL: http://localhost:${PORT}
📊 Health Check: http://localhost:${PORT}/health
🔌 API Base URL: http://localhost:${PORT}/api
📡 WebSocket: ws://localhost:${PORT}
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

// Start the server
startServer();

module.exports = { app, server, io };

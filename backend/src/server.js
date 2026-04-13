require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');
const { sequelize } = require('./models');
const routes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');
const { socketAuth } = require('./middleware/socketAuth');

const app = express();
const server = http.createServer(app);

// Socket.io
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] }
});
io.use(socketAuth);
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id} — User: ${socket.userId}`);
  socket.join(`user_${socket.userId}`);
  socket.on('join_room', (room) => socket.join(room));
  socket.on('disconnect', () => console.log(`Socket disconnected: ${socket.id}`));
});
app.set('io', io);

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => res.json({
  status: 'OK', app: 'Mero Ghar API', version: '1.0.0',
  timestamp: new Date().toISOString()
}));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
    }
    server.listen(PORT, () => {
      console.log(`🚀 Mero Ghar API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Startup error:', err);
    process.exit(1);
  }
}

start();

module.exports = { app, io };

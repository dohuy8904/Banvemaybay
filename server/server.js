import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';

// Socket
import { initSocket } from './socket.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import flightRoutes from './routes/flightRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import promoRoutes from './routes/promotionRoutes.js';
import chatRoute from './routes/chat.js';
import systemRouter from "./routes/system.js";
import settingsRoutes from './routes/settings.js';


import { maintenanceMiddleware } from './middlewares/maintenance.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Socket
  initSocket(server);

  app.use(cors());
  app.use(express.json());
  app.use(maintenanceMiddleware);

  try {
    // ✅ CONNECT MONGODB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB error:', err);
    process.exit(1);
  }

  // API
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/flights', flightRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/promotions', promoRoutes);
  app.use('/api/chat', chatRoute);
  app.use("/api/system", systemRouter);
  app.use('/api/settings', settingsRoutes);
  

  // DEV
  app.get('/', (req, res) => res.send('🚀 API Mongo running...'));

  server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}

startServer();
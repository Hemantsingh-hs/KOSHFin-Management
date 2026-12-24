import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import tenantRoutes from './routes/tenantRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import messRoutes from './routes/messRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import summaryRoutes from './routes/summaryRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import whatsappRoutes from './routes/whatsappRoutes.js';

import { startWhatsAppScheduler } from './services/whatsappScheduler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
await connectDB();

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Dev-friendly permissive CORS
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Root & Health check
app.get('/', (req, res) => {
  res.json({
    project: 'KoshFin API',
    description: 'PG, Hostel, Room & Financial Management System Backend',
    version: '1.0.0',
    status: 'online',
    endpoints: {
      auth: '/api/auth',
      properties: '/api/properties',
      rooms: '/api/rooms',
      tenants: '/api/tenants',
      transactions: '/api/transactions',
      reminders: '/api/reminders',
      mess: '/api/mess',
      notifications: '/api/notifications',
      summary: '/api/summary',
      aiAssistant: '/api/ai/chat',
    },
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/mess', messRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/whatsapp', whatsappRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 KoshFin Backend Server running on http://localhost:${PORT}`);
  console.log(`📡 Linked to MongoDB at ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/koshfin'}`);
  // Start the background WhatsApp scheduler
  startWhatsAppScheduler(30000);

  // Initialize WhatsApp Web Bot session for automated real messaging
  import('./services/whatsappBot.js')
    .then(({ initializeWhatsAppBot }) => {
      initializeWhatsAppBot().catch((e) => console.warn('🤖 WhatsApp Bot init notice:', e.message));
    })
    .catch((err) => console.warn('Could not load whatsappBot:', err.message));
});

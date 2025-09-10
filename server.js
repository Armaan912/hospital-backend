import { createServer } from 'http'
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/config.js';
import connectDB from './config/db.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import errorMiddleware from './middleware/errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS Configuration
const corsOptions = {
  origin: config.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
// Suppress noisy Socket.IO probe requests from logs (no socket.io in this app)
app.use(morgan('dev', {
  skip: (req) => req.url.startsWith('/socket.io')
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/hospitals', hospitalRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'Hospital API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Route not found' 
  });
});

// Error handling middleware
app.use(errorMiddleware);

const server = createServer(app)

// Connect to MongoDB
connectDB();

const PORT = config.PORT
server
  .listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`)
  })
  .on('error', (err) => {
    console.error('❌ Server startup error:', err.message)
  })
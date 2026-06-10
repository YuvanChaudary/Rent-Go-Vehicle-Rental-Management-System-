import express from 'express';
import { apiRouter } from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

// 1. JSON Request parsing and URL parameters decoding limit configs
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2. Custom CORS & Security headers middleware policy
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// 3. Mount REST APIs gateway router
app.use('/api/v1', apiRouter);

// 4. Fallback handler for unmapped routes
app.use('/api/*', (req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `The endpoint ${req.method} ${req.baseUrl || req.path} is not found on this server`,
    },
  });
});

// 5. Global central exception interception system
app.use(errorHandler);

export default app;
export { app };

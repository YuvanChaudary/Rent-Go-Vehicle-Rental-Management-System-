import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { locationRouter } from './location.routes.js';
import { pricingRouter } from './pricing.routes.js';
import { vehicleRouter } from './vehicle.routes.js';
import { bookingRouter } from './booking.routes.js';
import { adminRouter } from './admin.routes.js';

const apiRouter = Router();

// Mounting endpoints to namespace
apiRouter.use('/auth', authRouter);
apiRouter.use('/locations', locationRouter);
apiRouter.use('/pricing', pricingRouter);
apiRouter.use('/vehicles', vehicleRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/admin', adminRouter);

// Health check endpoint
apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    api: 'RentiGo Rest core module API v1',
  });
});

export default apiRouter;
export { apiRouter };

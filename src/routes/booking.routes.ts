import { Router } from 'express';
import {
  createBooking,
  getCustomerBookings,
  getAgencyBookings,
  updateBookingStatus,
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/rbac.middleware.js';
import { bookingValidator } from '../validators/validators.js';

const bookingRouter = Router();

// Create booking reservation (Customer exclusive)
bookingRouter.post('/', protect, authorizeRoles('Customer'), bookingValidator, createBooking);

// View booking tracks
bookingRouter.get('/customer', protect, authorizeRoles('Customer', 'Admin'), getCustomerBookings);
bookingRouter.get('/agency', protect, authorizeRoles('Agency', 'Admin'), getAgencyBookings);

// Lifecycle states transition operator console (Cancel, Approve, Reject, In-Progress, Conclude)
bookingRouter.patch('/:id/state', protect, updateBookingStatus);

export default bookingRouter;
export { bookingRouter };

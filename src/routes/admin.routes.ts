import { Router } from 'express';
import {
  getSystemAnalytics,
  getPendingVehiclesApprovalList,
  approveVehicleListing,
  getAllSystemUsers,
  updateUserSuspension,
} from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/rbac.middleware.js';

const adminRouter = Router();

// Securely scope entire group to System Administrators
adminRouter.use(protect, authorizeRoles('Admin'));

// System analytics summary metrics
adminRouter.get('/analytics', getSystemAnalytics);

// Approvals Queue interface
adminRouter.get('/verification-queue', getPendingVehiclesApprovalList);
adminRouter.patch('/verify/:id', approveVehicleListing);

// Global user profile records and active suspension matrices
adminRouter.get('/users', getAllSystemUsers);
adminRouter.patch('/users/:id/suspend', updateUserSuspension);

export default adminRouter;
export { adminRouter };

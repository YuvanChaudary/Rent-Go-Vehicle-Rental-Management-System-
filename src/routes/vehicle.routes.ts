import { Router } from 'express';
import {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  updateVehicleStatus,
  deleteVehicle,
} from '../controllers/vehicle.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/rbac.middleware.js';
import { vehicleValidator } from '../validators/validators.js';

const vehicleRouter = Router();

// Public routes: Browsing catalogue profiles
vehicleRouter.get('/', getAllVehicles);
vehicleRouter.get('/:id', getVehicleById);

// Protected routes: Creating & managing fleet listing inventories
vehicleRouter.post('/', protect, authorizeRoles('Agency', 'Admin'), vehicleValidator, createVehicle);
vehicleRouter.put('/:id', protect, authorizeRoles('Agency', 'Admin'), vehicleValidator, updateVehicle);
vehicleRouter.patch('/:id/status', protect, authorizeRoles('Agency', 'Admin'), updateVehicleStatus);
vehicleRouter.delete('/:id', protect, authorizeRoles('Agency', 'Admin'), deleteVehicle);

export default vehicleRouter;
export { vehicleRouter };

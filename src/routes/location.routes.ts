import { Router } from 'express';
import { getAllLocations, createLocation } from '../controllers/location.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/rbac.middleware.js';
import { locationValidator } from '../validators/validators.js';

const locationRouter = Router();

// Everyone can view available station terminals
locationRouter.get('/', getAllLocations);

// Only Administrators can configure brand new station depots
locationRouter.post('/', protect, authorizeRoles('Admin'), locationValidator, createLocation);

export default locationRouter;
export { locationRouter };

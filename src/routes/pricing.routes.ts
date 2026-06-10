import { Router } from 'express';
import { getAllPlans, createPlan } from '../controllers/pricing.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorizeRoles } from '../middleware/rbac.middleware.js';
import { pricingPlanValidator } from '../validators/validators.js';

const pricingRouter = Router();

// Everyone can view available pricing layers
pricingRouter.get('/', getAllPlans);

// Only Admin can configure promotional tier structures
pricingRouter.post('/', protect, authorizeRoles('Admin'), pricingPlanValidator, createPlan);

export default pricingRouter;
export { pricingRouter };

import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { registerValidator, loginValidator } from '../validators/validators.js';

const authRouter = Router();

// Public auth actions
authRouter.post('/register', registerValidator, register);
authRouter.post('/login', loginValidator, login);
authRouter.post('/logout', logout);

// Session context queries
authRouter.get('/me', protect, getMe);

export default authRouter;
export { authRouter };

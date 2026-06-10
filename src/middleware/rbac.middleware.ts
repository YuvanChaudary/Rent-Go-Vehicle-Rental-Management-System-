import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';

export function authorizeRoles(...allowedRoles: ('Customer' | 'Agency' | 'Admin')[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication is required for this operation',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Resource restricted. Required roles: [${allowedRoles.join(', ')}]. Current: ${req.user.role}`,
      });
    }

    next();
  };
}

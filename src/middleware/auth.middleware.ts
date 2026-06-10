import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'Customer' | 'Agency' | 'Admin';
    name: string;
  };
}

export async function protect(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token: string | undefined;

  // 1. Extract from Authorization header: 'Bearer <token>'
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } 
  // 2. Cookie fallback support
  else if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, pair) => {
      const [key, value] = pair.trim().split('=');
      acc[key] = value;
      return acc;
    }, {} as Record<string, string>);
    token = cookies['token'];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied: No session or token found',
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'fallback-rentigo-development-secret-key-13579';
    const decoded = jwt.verify(token, secret) as { id: string; email: string; role: 'Customer' | 'Agency' | 'Admin'; name: string };

    // Query active database record 
    if (process.env.MONGODB_URI) {
      const activeUser = await User.findById(decoded.id).select('-password');
      if (!activeUser) {
        return res.status(401).json({
          success: false,
          message: 'Invalid User Context: User profile no longer exists in database register',
        });
      }
      
      req.user = {
        id: activeUser._id.toString(),
        email: activeUser.email,
        role: activeUser.role,
        name: activeUser.name,
      };
    } else {
      // Offline fallback state model
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        name: decoded.name,
      };
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied: Expired or corrupt session payload',
    });
  }
}

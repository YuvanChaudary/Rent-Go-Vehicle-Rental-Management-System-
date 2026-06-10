import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { User } from '../models/User.js';
import { getDBStatus } from '../config/db.js';

// In-Memory Database store fallback for sandboxed development when MONGODB_URI is absent
export const mockUsers: any[] = [
  {
    _id: '646f12345678901234567801',
    name: 'Jane Customer',
    email: 'customer@rentigo.com',
    password: '', // Will be hashed below
    role: 'Customer',
    phone: '+1-555-0100',
    address: '456 Client Boulevard, San Francisco, CA',
  },
  {
    _id: '646f12345678901234567802',
    name: 'Drive Green Fleet Rentals',
    email: 'agency@rentigo.com',
    password: '', // Will be hashed below
    role: 'Agency',
    phone: '+1-555-0200',
    address: '100 Fleet Depot, Oakland, CA',
  },
  {
    _id: '646f12345678901234567803',
    name: 'Super Administrator',
    email: 'admin@rentigo.com',
    password: '', // Will be hashed below
    role: 'Admin',
    phone: '+1-555-0300',
    address: '1 HQ Plaza, San Jose, CA',
  }
];

// Initialize mock password hashes on startup
async function initMockHashes() {
  const hash = await bcrypt.hash('password123', 10);
  mockUsers.forEach(u => u.password = hash);
}
initMockHashes();

function generateJWT(user: { id: string; email: string; role: string; name: string }): string {
  const secret = process.env.JWT_SECRET || 'fallback-rentigo-development-secret-key-13579';
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    secret,
    { expiresIn: '7d' }
  );
}

export async function register(req: AuthenticatedRequest, res: Response) {
  const { name, email, password, phone, address, role } = req.body;
  const userRole = role || 'Customer';

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists',
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
        role: userRole,
        phone,
        address,
      });

      const token = generateJWT({
        id: newUser._id.toString(),
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return res.status(211).json({
        success: true,
        message: 'Account registered successfully (Database storage)',
        token,
        user: {
          id: newUser._id.toString(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          phone: newUser.phone,
          address: newUser.address,
        },
      });
    } else {
      // Memory Mock Register path
      const existingMock = mockUsers.find(u => u.email === email.toLowerCase());
      if (existingMock) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists in mock registry',
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newMockId = `646f123${Math.floor(1000000 + Math.random() * 9000000).toString()}`;
      const newMockUser = {
        _id: newMockId,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: userRole,
        phone,
        address,
      };

      mockUsers.push(newMockUser);

      const token = generateJWT({
        id: newMockId,
        email: newMockUser.email,
        role: newMockUser.role,
        name: newMockUser.name,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(201).json({
        success: true,
        message: 'Account registered successfully (In-Memory virtual fallback)',
        token,
        user: {
          id: newMockId,
          name: newMockUser.name,
          email: newMockUser.email,
          role: newMockUser.role,
          phone: newMockUser.phone,
          address: newMockUser.address,
        },
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to process registrations request',
      error: error.message,
    });
  }
}

export async function login(req: AuthenticatedRequest, res: Response) {
  const { email, password } = req.body;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email address or passcode combination',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         return res.status(401).json({
          success: false,
          message: 'Invalid email address or passcode combination',
        });
      }

      const token = generateJWT({
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully (Database validation)',
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
        },
      });
    } else {
      // Memory Mock Login path
      const user = mockUsers.find(u => u.email === email.toLowerCase());
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email address or passcode combination (Mock validation failed)',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email address or passcode combination (Mock verification failed)',
        });
      }

      const token = generateJWT({
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully (In-Memory confirmation)',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
        },
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to authenticate user credential logins',
      error: error.message,
    });
  }
}

export async function logout(req: AuthenticatedRequest, res: Response) {
  res.clearCookie('token');
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully from session context',
  });
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Access Denied: Session payload reference state missing',
    });
  }

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User identity profile could not be located in database records',
        });
      }
      return res.status(200).json({
        success: true,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
        }
      });
    } else {
      // Mock retrieve path
      const user = mockUsers.find(u => u._id === req.user?.id);
      if (!user) {
        return res.status(200).json({
          success: true,
          user: req.user,
        });
      }
      return res.status(200).json({
        success: true,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          address: user.address,
        }
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'An error occurred fetching authentic credentials payload',
      error: error.message,
    });
  }
}

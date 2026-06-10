import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Booking } from '../models/Booking.js';
import { getDBStatus } from '../config/db.js';
import { mockUsers } from './auth.controller.js';
import { mockVehicles } from './vehicle.controller.js';
import { mockBookings } from './booking.controller.js';

export async function getSystemAnalytics(req: AuthenticatedRequest, res: Response) {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      const [userCount, vehicleCount, bookingCount] = await Promise.all([
        User.countDocuments(),
        Vehicle.countDocuments(),
        Booking.countDocuments(),
      ]);

      const approvedBookings = await Booking.find({ bookingStatus: { $in: ['Approved', 'Paid', 'Active', 'Completed'] } });
      const totalRevenue = approvedBookings.reduce((sum, b) => sum + b.totalAmount, 0);

      // System utilization rate: (Booked vehicles / Total assets)
      const bookedCount = await Vehicle.countDocuments({ availabilityStatus: 'Booked' });
      const utilizationRate = vehicleCount > 0 ? (bookedCount / vehicleCount) * 100 : 0;

      return res.status(200).json({
        success: true,
        data: {
          metrics: {
            totalUsers: userCount,
            totalVehicles: vehicleCount,
            totalBookings: bookingCount,
            grossRevenue: Math.round(totalRevenue * 100) / 100,
            activeUtilizationRate: Math.round(utilizationRate * 10) / 10,
          },
          dbStatus: {
            connected: true,
            provider: 'MongoDB Atlas Cluster',
          }
        },
      });
    } else {
      // Memory Sandbox analytics evaluation
      const totalUsers = mockUsers.length;
      const totalVehicles = mockVehicles.length;
      const totalBookings = mockBookings.length;

      const activeRevenues = mockBookings
        .filter(b => ['Approved', 'Paid', 'Active', 'Completed'].includes(b.bookingStatus))
        .reduce((sum, b) => sum + b.totalAmount, 0);

      const bookedCount = mockVehicles.filter(v => v.availabilityStatus === 'Booked').length;
      const utilizationRate = totalVehicles > 0 ? (bookedCount / totalVehicles) * 100 : 0;

      return res.status(200).json({
        success: true,
        message: 'System performance reports generated (In-Memory virtual diagnostics)',
        data: {
          metrics: {
            totalUsers,
            totalVehicles,
            totalBookings,
            grossRevenue: Math.round(activeRevenues * 100) / 100,
            activeUtilizationRate: Math.round(utilizationRate * 10) / 10,
          },
          dbStatus: {
            connected: false,
            provider: 'Static Mock Array Registers',
          }
        }
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to balance system telemetry report models',
      error: error.message,
    });
  }
}

export async function getPendingVehiclesApprovalList(req: AuthenticatedRequest, res: Response) {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      const list = await Vehicle.find({ isApprovedByAdmin: false }).populate('owner', 'name email phone');
      return res.status(200).json({
        success: true,
        data: list,
      });
    } else {
      const list = mockVehicles.filter(v => !v.isApprovedByAdmin);
      return res.status(200).json({
        success: true,
        data: list,
      });
    }
  } catch (error: any) {
     return res.status(500).json({
      success: false,
      message: 'Could not fetch validation queue list',
      error: error.message,
    });
  }
}

export async function approveVehicleListing(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Target vehicle not found',
        });
      }

      vehicle.isApprovedByAdmin = true;
      await vehicle.save();

      return res.status(200).json({
        success: true,
        message: 'Vehicle listing has been verified and approved successfully for active client browsing',
        data: vehicle,
      });
    } else {
      const idx = mockVehicles.findIndex(v => v._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'Target mock vehicle not found',
        });
      }

      mockVehicles[idx].isApprovedByAdmin = true;
      return res.status(200).json({
        success: true,
        message: 'Vehicle listing has been approved successfully in memory (Mock)',
        data: mockVehicles[idx],
      });
    }
  } catch (error: any) {
     return res.status(500).json({
      success: false,
      message: 'Operation failed, could not verify vehicle listing',
      error: error.message,
    });
  }
}

export async function getAllSystemUsers(req: AuthenticatedRequest, res: Response) {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      const list = await User.find().select('-password');
      return res.status(200).json({
        success: true,
        data: list,
      });
    } else {
      // Return list of mock users excluding credentials hashes
      const safeMocks = mockUsers.map(({ password, ...u }) => u);
      return res.status(200).json({
        success: true,
        data: safeMocks,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve platform users register',
      error: error.message,
    });
  }
}

export async function updateUserSuspension(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { isSuspended } = req.body; // boolean

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User profile not found',
        });
      }

      if (user.role === 'Admin') {
        return res.status(400).json({
          success: false,
          message: 'Operation block: Cannot suspend another platform administrator',
        });
      }

      user.status = isSuspended ? 'Suspended' : 'Active';
      await user.save();

      return res.status(200).json({
        success: true,
        message: `User status set to [${user.status}] successfully`,
        data: { id: user._id, name: user.name, status: user.status },
      });
    } else {
      const idx = mockUsers.findIndex(u => u._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'User profile not found in memory (Mock)',
        });
      }

      if (mockUsers[idx].role === 'Admin') {
         return res.status(400).json({
          success: false,
          message: 'Operation block: Cannot modify administrator role states',
        });
      }

      mockUsers[idx].status = isSuspended ? 'Suspended' : 'Active';
      return res.status(200).json({
        success: true,
        message: `User status set to [${mockUsers[idx].status}] successfully (Mock)`,
        data: { id: mockUsers[idx]._id, name: mockUsers[idx].name, status: mockUsers[idx].status },
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update user status flags',
      error: error.message,
    });
  }
}

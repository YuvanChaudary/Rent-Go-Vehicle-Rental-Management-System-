import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { Booking } from '../models/Booking.js';
import { Vehicle } from '../models/Vehicle.js';
import { getDBStatus } from '../config/db.js';
import { mockVehicles } from './vehicle.controller.js';

export let mockBookings: any[] = [
  {
    _id: '646f56789012345678411001',
    user: '646f12345678901234567801', // Jane Customer
    vehicle: '646f45678901234567831001', // Tesla Model Y
    startDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // starts tomorrow
    endDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(), // 3 days
    bookingStatus: 'Approved',
    totalAmount: 255, // 3 days x $85
  },
  {
    _id: '646f56789012345678411002',
    user: '646f12345678901234567801',
    vehicle: '646f45678901234567831002', // Vespa 150
    startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // active booking
    endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    bookingStatus: 'Active',
    totalAmount: 112, // 4 days x $28
  }
];

// Helper to calculate total bill with advanced rate scaling (Daily, Weekly, Monthly tier breaks)
function calculateRentalPrice(days: number, daily: number, weekly: number, monthly: number): number {
  if (days <= 0) return 0;
  
  // Calculate pricing based on the best tier representation
  const months = Math.floor(days / 30);
  let remainder = days % 30;
  const weeks = Math.floor(remainder / 7);
  remainder = remainder % 7;

  const monthMultiplier = monthly; // monthly flat rate
  const weekMultiplier = weekly;   // weekly flat rate
  
  let total = 0;
  
  if (months > 0) {
    total += months * monthMultiplier;
  } else if (days >= 20) {
    // If renting for almost 3 weeks to a month, cap at monthly rate to be consumer-friendly
    return Math.min(days * daily, monthly);
  }
  
  if (weeks > 0) {
    total += weeks * weekMultiplier;
  } else if (remainder >= 5) {
    // If renting for 5-6 days, cap at weekly rate
    total += Math.min(remainder * daily, weekly);
    return total;
  }
  
  total += remainder * daily;
  return Math.round(total * 100) / 100;
}

export async function createBooking(req: AuthenticatedRequest, res: Response) {
  const { vehicle, startDate, endDate } = req.body;
  const userId = req.user?.id;

  if (!userId) {
     return res.status(401).json({
      success: false,
      message: 'Access Denied: Customer profile missing',
    });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));

  if (totalDays <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Booking duration must be at least 1 day context',
    });
  }

  try {
    const { connected } = getDBStatus();

    if (connected) {
      // 1. Fetch Target Vehicle details
      const targetVehicle = await Vehicle.findById(vehicle);
      if (!targetVehicle) {
        return res.status(404).json({
          success: false,
          message: 'Target vehicle does not exist',
        });
      }

      // Check standard registration approval
      if (!targetVehicle.isApprovedByAdmin) {
        return res.status(400).json({
          success: false,
          message: 'Booking rejected: Selected vehicle is awaiting administrative safety verification controls',
        });
      }

      if (targetVehicle.availabilityStatus === 'Maintenance' || targetVehicle.availabilityStatus === 'Inactive') {
        return res.status(400).json({
          success: false,
          message: `Booking rejected: Vehicle is currently marked as [${targetVehicle.availabilityStatus}]`,
        });
      }

      // 2. Conflict Detection (Scheduling overlap check)
      // Query overlapping status: status must not be 'Rejected' or 'Cancelled'
      const activeConflict = await Booking.findOne({
        vehicle,
        bookingStatus: { $nin: ['Rejected', 'Cancelled', 'Completed'] },
        $or: [
          { startDate: { $lt: end }, endDate: { $gt: start } }
        ]
      });

      if (activeConflict) {
        return res.status(409).json({
          success: false,
          message: 'Booking collision detected: This vehicle is already reserved or booked by another customer for the requested time frame',
        });
      }

      // 3. Dynamic Price aggregation
      const totalAmount = calculateRentalPrice(
        totalDays, 
        targetVehicle.dailyPrice, 
        targetVehicle.weeklyPrice, 
        targetVehicle.monthlyPrice
      );

      // 4. Create record
      const booking = await Booking.create({
        user: userId,
        vehicle,
        startDate: start,
        endDate: end,
        bookingStatus: 'Pending',
        totalAmount,
      });

      return res.status(201).json({
        success: true,
        message: 'Booking request transmitted successfully. Awaiting agency approval.',
        data: booking,
      });
    } else {
      // Offline fallback state calculations
      const targetVehicle = mockVehicles.find(v => v._id === vehicle);
      if (!targetVehicle) {
        return res.status(404).json({
          success: false,
          message: 'Target mock vehicle does not exist',
        });
      }

      if (targetVehicle.availabilityStatus === 'Maintenance' || targetVehicle.availabilityStatus === 'Inactive') {
        return res.status(400).json({
          success: false,
          message: `Booking rejected: Vehicle is in [${targetVehicle.availabilityStatus}] phase`,
        });
      }

      // Conflict detection mock search
      const overlapFound = mockBookings.some(b => {
        if (b.vehicle !== vehicle) return false;
        if (['Rejected', 'Cancelled', 'Completed'].includes(b.bookingStatus)) return false;
        const bStart = new Date(b.startDate);
        const bEnd = new Date(b.endDate);
        return bStart < end && bEnd > start;
      });

      if (overlapFound) {
        return res.status(409).json({
          success: false,
          message: 'Booking collision detected (Mock): This vehicle is already rented for the chosen days',
        });
      }

      const totalAmount = calculateRentalPrice(
        totalDays,
        targetVehicle.dailyPrice,
        targetVehicle.weeklyPrice,
        targetVehicle.monthlyPrice
      );

      const newId = `646f56789012345678411${Math.floor(100 + Math.random() * 900)}`;
      const booking = {
        _id: newId,
        user: userId,
        vehicle,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        bookingStatus: 'Pending',
        totalAmount,
      };

      mockBookings.push(booking);

      return res.status(201).json({
        success: true,
        message: 'Booking request transmitted successfully (Mock Sandbox mode)',
        data: booking,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to process booking execution request',
      error: error.message,
    });
  }
}

export async function getCustomerBookings(req: AuthenticatedRequest, res: Response) {
  const userId = req.user?.id;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const list = await Booking.find({ user: userId })
        .populate({
          path: 'vehicle',
          select: 'vehicleName vehicleNumber dailyPrice brand model',
          populate: { path: 'location', select: 'name city state' }
        })
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        data: list,
      });
    } else {
      const list = mockBookings.filter(b => b.user === userId);
      // Map basic details for frontend integration complete presentation
      const listWithProps = list.map(b => {
        const matchingVehicle = mockVehicles.find(v => v._id === b.vehicle);
        return {
          ...b,
          vehicle: matchingVehicle ? {
            _id: matchingVehicle._id,
            vehicleName: matchingVehicle.vehicleName,
            vehicleNumber: matchingVehicle.vehicleNumber,
            brand: matchingVehicle.brand,
            model: matchingVehicle.model,
          } : null,
        };
      });

      return res.status(200).json({
        success: true,
        data: listWithProps,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve active client records list',
      error: error.message,
    });
  }
}

export async function getAgencyBookings(req: AuthenticatedRequest, res: Response) {
  const agencyId = req.user?.id;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      // Retrieve vehicles owned by this agency
      const myVehicles = await Vehicle.find({ owner: agencyId }).select('_id');
      const vehicleIds = myVehicles.map(v => v._id);

      const list = await Booking.find({ vehicle: { $in: vehicleIds } })
        .populate('vehicle', 'vehicleName vehicleNumber dailyPrice')
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        data: list,
      });
    } else {
      // Fetch owned vehicle ids
      const myVehicleIds = mockVehicles.filter(v => v.owner === agencyId).map(v => v._id);
      const list = mockBookings.filter(b => myVehicleIds.includes(b.vehicle));

      const populated = list.map(b => {
        const vehicle = mockVehicles.find(v => v._id === b.vehicle);
        return {
          ...b,
          vehicle: vehicle ? { vehicleName: vehicle.vehicleName, vehicleNumber: vehicle.vehicleNumber } : null,
          user: { name: 'Customer Client', email: 'user@client.com', phone: '+1-555-4444' }
        };
      });

      return res.status(200).json({
        success: true,
        data: populated,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch booking list for rental agency',
      error: error.message,
    });
  }
}

export async function updateBookingStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { bookingStatus, rejectionReason } = req.body;

  const validStatuses = ['Pending', 'Approved', 'Rejected', 'Paid', 'Active', 'Completed', 'Cancelled'];
  if (!validStatuses.includes(bookingStatus)) {
    return res.status(400).json({
      success: false,
      message: 'Requested booking lifecycle state update is invalid',
    });
  }

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const booking = await Booking.findById(id).populate('vehicle');
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Target booking order record not found',
        });
      }

      const targetVehicle = booking.vehicle as any;

      // Permission controls:
      // - Customer can set status to 'Cancelled'
      // - Agency owner of vehicle can approve/reject/complete
      // - Admin can perform any transition
      const isOwner = targetVehicle.owner.toString() === req.user?.id;
      const isAdmin = req.user?.role === 'Admin';
      const isCustomerSelf = booking.user.toString() === req.user?.id;

      if (bookingStatus === 'Cancelled' && !isCustomerSelf && !isAdmin) {
         return res.status(403).json({
          success: false,
          message: 'Access Denied: Only the booking client can cancel this lease reservation',
        });
      }

      if (['Approved', 'Rejected', 'Active', 'Completed'].includes(bookingStatus) && !isOwner && !isAdmin) {
         return res.status(403).json({
          success: false,
          message: 'Access Denied: Restricted to authorization agency owners',
        });
      }

      booking.bookingStatus = bookingStatus;
      if (bookingStatus === 'Rejected' && rejectionReason) {
         booking.rejectionReason = rejectionReason;
      }

      // If booking turns active, write vehicle availabilityStatus status to Booked
      if (bookingStatus === 'Active') {
         await Vehicle.findByIdAndUpdate(targetVehicle._id, { availabilityStatus: 'Booked' });
      }

      // If booking is Completed, return vehicle to Available
      if (bookingStatus === 'Completed' || bookingStatus === 'Cancelled' || bookingStatus === 'Rejected') {
         await Vehicle.findByIdAndUpdate(targetVehicle._id, { availabilityStatus: 'Available' });
      }

      await booking.save();

      return res.status(200).json({
        success: true,
        message: `Booking session status successfully transited to [${bookingStatus}]`,
        data: booking,
      });
    } else {
      const idx = mockBookings.findIndex(b => b._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'Target mock booking record not found',
        });
      }

      const booking = mockBookings[idx];
      const matchingVehicle = mockVehicles.find(v => v._id === booking.vehicle);

      booking.bookingStatus = bookingStatus;
      if (bookingStatus === 'Rejected' && rejectionReason) {
         booking.rejectionReason = rejectionReason;
      }

      if (matchingVehicle) {
        if (bookingStatus === 'Active') {
          matchingVehicle.availabilityStatus = 'Booked';
        }
        if (bookingStatus === 'Completed' || bookingStatus === 'Cancelled' || bookingStatus === 'Rejected') {
          matchingVehicle.availabilityStatus = 'Available';
        }
      }

      return res.status(200).json({
        success: true,
        message: `Booking session status successfully updated to [${bookingStatus}] (Mock Fallback)`,
        data: booking,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update booking status state machine',
      error: error.message,
    });
  }
}

import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { Vehicle } from '../models/Vehicle.js';
import { getDBStatus } from '../config/db.js';

export let mockVehicles: any[] = [
  {
    _id: '646f45678901234567831001',
    owner: '646f12345678901234567802', // Drive Green agency
    vehicleName: 'Tesla Model Y Dual Motor',
    vehicleNumber: 'CA-7YYY22',
    vehicleType: '4-wheeler',
    brand: 'Tesla',
    model: 'Model Y',
    modelYear: 2024,
    fuelType: 'Electric',
    transmission: 'Automatic',
    dailyPrice: 85,
    weeklyPrice: 500,
    monthlyPrice: 1800,
    availabilityStatus: 'Available',
    location: '646f23456789012345678101', // SFO Depot
    images: ['https://images.unsplash.com/photo-1620891549027-942fdc95d3f5?auto=format&fit=crop&q=80&w=600'],
    isApprovedByAdmin: true,
  },
  {
    _id: '646f45678901234567831002',
    owner: '646f12345678901234567802',
    vehicleName: 'Vespa Primavera 150 Scooter',
    vehicleNumber: 'CA-9VESPA',
    vehicleType: '2-wheeler',
    brand: 'Vespa',
    model: 'Primavera 150',
    modelYear: 2023,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    dailyPrice: 28,
    weeklyPrice: 160,
    monthlyPrice: 550,
    availabilityStatus: 'Available',
    location: '646f23456789012345678101', // SFO Depot
    images: ['https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=600'],
    isApprovedByAdmin: true,
  },
  {
    _id: '646f45678901234567831003',
    owner: '646f12345678901234567802',
    vehicleName: 'Ford Explorer 4WD SUV',
    vehicleNumber: 'CA-EXPLOR',
    vehicleType: '4-wheeler',
    brand: 'Ford',
    model: 'Explorer',
    modelYear: 2023,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    dailyPrice: 75,
    weeklyPrice: 450,
    monthlyPrice: 1600,
    availabilityStatus: 'Available',
    location: '646f23456789012345678102', // LA Depot
    images: ['https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600'],
    isApprovedByAdmin: true,
  },
  {
    _id: '646f45678901234567831004',
    owner: '646f12345678901234567802',
    vehicleName: 'Ducati Monster scrambler',
    vehicleNumber: 'CA-DUCATI',
    vehicleType: '2-wheeler',
    brand: 'Ducati',
    model: 'Scrambler 800',
    modelYear: 2022,
    fuelType: 'Petrol',
    transmission: 'Manual',
    dailyPrice: 45,
    weeklyPrice: 270,
    monthlyPrice: 950,
    availabilityStatus: 'Available',
    location: '646f23456789012345678103', // Seattle Depot
    images: ['https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=600'],
    isApprovedByAdmin: true,
  },
];

export async function getAllVehicles(req: AuthenticatedRequest, res: Response) {
  const { type, fuel, trans, locationId, keyword, minPrice, maxPrice } = req.query;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const filters: any = {};

      if (type) filters.vehicleType = type;
      if (fuel) filters.fuelType = fuel;
      if (trans) filters.transmission = trans;
      if (locationId) filters.location = locationId;
      if (keyword) {
        filters.$or = [
          { vehicleName: { $regex: keyword, $options: 'i' } },
          { brand: { $regex: keyword, $options: 'i' } },
          { model: { $regex: keyword, $options: 'i' } },
        ];
      }

      if (minPrice || maxPrice) {
        filters.dailyPrice = {};
        if (minPrice) filters.dailyPrice.$gte = Number(minPrice);
        if (maxPrice) filters.dailyPrice.$lte = Number(maxPrice);
      }

      // Customers can only browse active, approved, or available listings.
      // Admin/Agency can view all, but let's default browse query for customers.
      const userRole = req.user?.role;
      if (userRole !== 'Admin' && userRole !== 'Agency') {
        filters.isApprovedByAdmin = true;
        filters.availabilityStatus = 'Available';
      }

      const vehicles = await Vehicle.find(filters).populate('location', 'name city state');
      return res.status(200).json({
        success: true,
        data: vehicles,
      });
    } else {
      // Offline fallback filters
      let list = [...mockVehicles];

      if (type) list = list.filter(v => v.vehicleType === type);
      if (fuel) list = list.filter(v => v.fuelType === fuel);
      if (trans) list = list.filter(v => v.transmission === trans);
      if (locationId) list = list.filter(v => v.location === locationId);
      if (keyword) {
        const kw = String(keyword).toLowerCase();
        list = list.filter(
          v =>
            v.vehicleName.toLowerCase().includes(kw) ||
            v.brand.toLowerCase().includes(kw) ||
            v.model.toLowerCase().includes(kw)
        );
      }
      if (minPrice) list = list.filter(v => v.dailyPrice >= Number(minPrice));
      if (maxPrice) list = list.filter(v => v.dailyPrice <= Number(maxPrice));

      return res.status(200).json({
        success: true,
        message: 'Queried vehicle list (In-Memory Fallback)',
        data: list,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to query vehicles list',
      error: error.message,
    });
  }
}

export async function getVehicleById(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const vehicle = await Vehicle.findById(id).populate('location').populate('owner', 'name email phone');
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle listing could not be found',
        });
      }
      return res.status(200).json({
        success: true,
        data: vehicle,
      });
    } else {
      const vehicle = mockVehicles.find(v => v._id === id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle listing could not be found in sandbox memory',
        });
      }
      return res.status(200).json({
        success: true,
        data: vehicle,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve vehicle specifications',
      error: error.message,
    });
  }
}

export async function createVehicle(req: AuthenticatedRequest, res: Response) {
  if (!req.user || (req.user.role !== 'Agency' && req.user.role !== 'Admin')) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Only Registered Agencies or Admins can list vehicles to the fleet',
    });
  }

  const {
    vehicleName,
    vehicleNumber,
    vehicleType,
    brand,
    model,
    modelYear,
    fuelType,
    transmission,
    dailyPrice,
    weeklyPrice,
    monthlyPrice,
    location,
    images,
  } = req.body;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const existing = await Vehicle.findOne({ vehicleNumber });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A vehicle with this registration license plate number already active',
        });
      }

      const vehicle = await Vehicle.create({
        owner: req.user.id,
        vehicleName,
        vehicleNumber,
        vehicleType,
        brand,
        model,
        modelYear,
        fuelType,
        transmission,
        dailyPrice,
        weeklyPrice,
        monthlyPrice,
        location,
        images: images || [],
        isApprovedByAdmin: req.user.role === 'Admin', // Admin uploads are auto-approved
      });

      return res.status(201).json({
        success: true,
        message: 'Vehicle listed successfully. Pending administrator verification approval.',
        data: vehicle,
      });
    } else {
      const existing = mockVehicles.find(v => v.vehicleNumber === vehicleNumber);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A vehicle with this license plate already exists in memory',
        });
      }

      const newId = `646f456789012345678${Math.floor(100000 + Math.random() * 900000)}`;
      const vehicle = {
        _id: newId,
        owner: req.user.id,
        vehicleName,
        vehicleNumber,
        vehicleType,
        brand,
        model,
        modelYear,
        fuelType,
        transmission,
        dailyPrice,
        weeklyPrice,
        monthlyPrice,
        location,
        images: images || ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600'],
        availabilityStatus: 'Available',
        isApprovedByAdmin: req.user.role === 'Admin', // Admin auto-approved
      };

      mockVehicles.push(vehicle);

      return res.status(201).json({
        success: true,
        message: 'Vehicle listed successfully (In-Memory Fallback).',
        data: vehicle,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to register the vehicle',
      error: error.message,
    });
  }
}

export async function updateVehicle(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle registry not found',
        });
      }

      // Safety check: only owner or Admin can update listing
      if (req.user?.role !== 'Admin' && vehicle.owner.toString() !== req.user?.id) {
        return res.status(403).json({
          success: false,
          message: 'Access Denied: You do not own this listing reference',
        });
      }

      const updated = await Vehicle.findByIdAndUpdate(id, req.body, { new: true });
      return res.status(200).json({
        success: true,
        message: 'Vehicle listing modified successfully',
        data: updated,
      });
    } else {
      const idx = mockVehicles.findIndex(v => v._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle registry not found in sandbox memory',
        });
      }

      const vehicle = mockVehicles[idx];
      if (req.user?.role !== 'Admin' && vehicle.owner !== req.user?.id) {
         return res.status(403).json({
          success: false,
          message: 'Access Denied: You do not own this listing reference',
        });
      }

      mockVehicles[idx] = { ...vehicle, ...req.body };
      return res.status(200).json({
        success: true,
        message: 'Vehicle listing modified successfully (Mock)',
        data: mockVehicles[idx],
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update vehicle record',
      error: error.message,
    });
  }
}

export async function updateVehicleStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { availabilityStatus } = req.body;

  if (!['Available', 'Booked', 'Maintenance', 'Inactive'].includes(availabilityStatus)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status update command parameter',
    });
  }

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
         return res.status(404).json({
          success: false,
          message: 'Vehicle not found',
        });
      }

      if (req.user?.role !== 'Admin' && vehicle.owner.toString() !== req.user?.id) {
         return res.status(403).json({
          success: false,
          message: 'Access Denied: Restricted to asset owner or administrators',
        });
      }

      vehicle.availabilityStatus = availabilityStatus;
      await vehicle.save();

      return res.status(200).json({
        success: true,
        message: `Status updated to [${availabilityStatus}]`,
        data: vehicle,
      });
    } else {
      const idx = mockVehicles.findIndex(v => v._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle not found in memory',
        });
      }

      const vehicle = mockVehicles[idx];
      if (req.user?.role !== 'Admin' && vehicle.owner !== req.user?.id) {
         return res.status(403).json({
          success: false,
          message: 'Access Denied: Restricted to asset owner or administrators',
        });
      }

      mockVehicles[idx].availabilityStatus = availabilityStatus;
      return res.status(200).json({
        success: true,
        message: `Status updated to [${availabilityStatus}] in memory`,
        data: mockVehicles[idx],
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update vehicle availability status',
      error: error.message,
    });
  }
}

export async function deleteVehicle(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const vehicle = await Vehicle.findById(id);
      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle records not found',
        });
      }

      if (req.user?.role !== 'Admin' && vehicle.owner.toString() !== req.user?.id) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized system command rejected',
        });
      }

      await Vehicle.findByIdAndDelete(id);
      return res.status(200).json({
        success: true,
        message: 'Vehicle removed from platform register database successfully',
      });
    } else {
      const idx = mockVehicles.findIndex(v => v._id === id);
      if (idx === -1) {
        return res.status(404).json({
          success: false,
          message: 'Vehicle records not found in memory',
        });
      }

      const vehicle = mockVehicles[idx];
      if (req.user?.role !== 'Admin' && vehicle.owner !== req.user?.id) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized system command rejected',
        });
      }

      mockVehicles.splice(idx, 1);
      return res.status(200).json({
        success: true,
        message: 'Vehicle removed from platform visual registry successfully (Mock)',
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to process vehicle deletion request',
      error: error.message,
    });
  }
}

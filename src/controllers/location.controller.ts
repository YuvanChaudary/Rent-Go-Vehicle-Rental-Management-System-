import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { Location } from '../models/Location.js';
import { getDBStatus } from '../config/db.js';

// Pre-seeded locations for smooth development playout when MongoDB is not connected
export let mockLocations: any[] = [
  {
    _id: '646f23456789012345678101',
    name: 'San Francisco International Airport Depot',
    address: 'SFO Terminal 3 Ground Hub',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94128',
    isActive: true,
  },
  {
    _id: '646f23456789012345678102',
    name: 'Downtown Los Angeles Center',
    address: '888 Figueroa Street Suite A',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90017',
    isActive: true,
  },
  {
    _id: '646f23456789012345678103',
    name: 'Seattle Union Station Terminal',
    address: '401 S Jackson St Depot',
    city: 'Seattle',
    state: 'WA',
    zipCode: '98104',
    isActive: true,
  }
];

export async function getAllLocations(req: AuthenticatedRequest, res: Response) {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      const locations = await Location.find({ isActive: true });
      return res.status(200).json({
        success: true,
        data: locations,
      });
    } else {
      return res.status(200).json({
        success: true,
        message: 'Loaded pre-seeded stations (In-Memory Fallback)',
        data: mockLocations,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to query locations',
      error: error.message,
    });
  }
}

export async function createLocation(req: AuthenticatedRequest, res: Response) {
  const { name, address, city, state, zipCode } = req.body;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const existing = await Location.findOne({ name });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A station depot with this naming scheme already exists',
        });
      }

      const location = await Location.create({ name, address, city, state, zipCode });
      return res.status(201).json({
        success: true,
        data: location,
      });
    } else {
      const existing = mockLocations.find(l => l.name === name);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A station depot with this name already exists in mock memory',
        });
      }

      const newId = `646f234567890${Math.floor(100000 + Math.random() * 900000)}`;
      const location = {
        _id: newId,
        name,
        address,
        city,
        state,
        zipCode,
        isActive: true,
      };

      mockLocations.push(location);
      return res.status(201).json({
        success: true,
        data: location,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create location depot station',
      error: error.message,
    });
  }
}

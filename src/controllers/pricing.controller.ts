import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { PricingPlan } from '../models/PricingPlan.js';
import { getDBStatus } from '../config/db.js';

export let mockPricingPlans: any[] = [
  {
    _id: '646f34567890123456782101',
    planName: 'Basic Daily Rider',
    description: 'Perfect for instantaneous quick trip requirements without bindings',
    dailyDiscountPercent: 0,
    weeklyDiscountPercent: 5,
    monthlyDiscountPercent: 10,
    isActive: true,
  },
  {
    _id: '646f34567890123456782102',
    planName: 'Weekly Commuter Pass',
    description: 'Structured savings for medium term work or vacation needs',
    dailyDiscountPercent: 5,
    weeklyDiscountPercent: 12,
    monthlyDiscountPercent: 18,
    isActive: true,
  },
  {
    _id: '646f34567890123456782103',
    planName: 'Monthly Value Pass',
    description: 'Significant cost deductions designed for long-term fleet occupancy',
    dailyDiscountPercent: 10,
    weeklyDiscountPercent: 20,
    monthlyDiscountPercent: 30,
    isActive: true,
  }
];

export async function getAllPlans(req: AuthenticatedRequest, res: Response) {
  try {
    const { connected } = getDBStatus();

    if (connected) {
      const plans = await PricingPlan.find({ isActive: true });
      return res.status(200).json({
        success: true,
        data: plans,
      });
    } else {
      return res.status(200).json({
        success: true,
        message: 'Loaded pre-seeded plans (In-Memory Fallback)',
        data: mockPricingPlans,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to query pricing plans',
      error: error.message,
    });
  }
}

export async function createPlan(req: AuthenticatedRequest, res: Response) {
  const { planName, description, dailyDiscountPercent, weeklyDiscountPercent, monthlyDiscountPercent } = req.body;

  try {
    const { connected } = getDBStatus();

    if (connected) {
      const existing = await PricingPlan.findOne({ planName });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A discount plan with this title already exists',
        });
      }

      const plan = await PricingPlan.create({
        planName,
        description,
        dailyDiscountPercent,
        weeklyDiscountPercent,
        monthlyDiscountPercent,
      });
      return res.status(201).json({
        success: true,
        data: plan,
      });
    } else {
      const existing = mockPricingPlans.find(p => p.planName === planName);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A discount plan with this name already exists in mock memory',
        });
      }

      const newId = `646f345678902${Math.floor(100000 + Math.random() * 900000)}`;
      const plan = {
        _id: newId,
        planName,
        description,
        dailyDiscountPercent,
        weeklyDiscountPercent,
        monthlyDiscountPercent,
        isActive: true,
      };

      mockPricingPlans.push(plan);
      return res.status(201).json({
        success: true,
        data: plan,
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: 'Failed to create pricing plan',
      error: error.message,
    });
  }
}
export default { getAllPlans, createPlan };

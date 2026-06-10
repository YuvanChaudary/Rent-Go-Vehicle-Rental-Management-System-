import mongoose from 'mongoose';

const PricingPlanSchema = new mongoose.Schema(
  {
    planName: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    dailyDiscountPercent: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 100,
    },
    weeklyDiscountPercent: {
      type: Number,
      required: true,
      default: 10,
      min: 0,
      max: 100,
    },
    monthlyDiscountPercent: {
      type: Number,
      required: true,
      default: 25,
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PricingPlan = (mongoose.models.PricingPlan || mongoose.model('PricingPlan', PricingPlanSchema)) as mongoose.Model<any>;
export default PricingPlan;

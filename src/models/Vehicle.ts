import mongoose from 'mongoose';

const VehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required (agency or owner account)'],
    },
    vehicleName: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
    },
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle license/registration number is required'],
      unique: true,
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: ['2-wheeler', '4-wheeler'],
      required: [true, 'Vehicle type (2-wheeler or 4-wheeler) is required'],
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Model descriptor is required'],
      trim: true,
    },
    modelYear: {
      type: Number,
      required: [true, 'Manufacturing year is required'],
      min: [1990, 'Year must be greater than 1990'],
    },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid'],
      required: true,
    },
    transmission: {
      type: String,
      enum: ['Manual', 'Automatic'],
      required: true,
    },
    dailyPrice: {
      type: Number,
      required: [true, 'Daily rental price is required'],
      min: [0, 'Daily price cannot be negative'],
    },
    weeklyPrice: {
      type: Number,
      required: [true, 'Weekly rental price is required'],
      min: [0, 'Weekly price cannot be negative'],
    },
    monthlyPrice: {
      type: Number,
      required: [true, 'Monthly rental price is required'],
      min: [0, 'Monthly price cannot be negative'],
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Booked', 'Maintenance', 'Inactive'],
      default: 'Available',
    },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Operating depot location reference is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    isApprovedByAdmin: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Vehicle = (mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema)) as mongoose.Model<any>;
export default Vehicle;

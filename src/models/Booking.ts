import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer account reference is required'],
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle reference is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start reservation timestamp is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End reservation timestamp is required'],
    },
    bookingStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Paid', 'Active', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    totalAmount: {
      type: Number,
      required: [true, 'Calculated total billing amount is required'],
      min: [0, 'Total billing amount cannot be negative'],
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to help avoid double-booking scenarios quickly at the database layer
BookingSchema.index({ vehicle: 1, bookingStatus: 1, startDate: 1, endDate: 1 });

export const Booking = (mongoose.models.Booking || mongoose.model('Booking', BookingSchema)) as mongoose.Model<any>;
export default Booking;

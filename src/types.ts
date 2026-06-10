export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: 'Customer' | 'Agency' | 'Admin';
  phone?: string;
  address?: string;
  status?: 'Active' | 'Suspended';
  createdAt?: string;
}

export interface Vehicle {
  _id?: string;
  owner?: string | User | any;
  vehicleName: string;
  vehicleNumber: string;
  vehicleType: '2-wheeler' | '4-wheeler';
  brand: string;
  model: string;
  modelYear: number;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  transmission: 'Manual' | 'Automatic';
  dailyPrice: number;
  weeklyPrice: number;
  monthlyPrice: number;
  availabilityStatus: 'Available' | 'Booked' | 'Maintenance' | 'Inactive';
  location: string | LocationDepot | any;
  images: string[];
  isApprovedByAdmin: boolean;
  createdAt?: string;
}

export interface LocationDepot {
  _id?: string;
  name: string;
  city: string;
  state: string;
  address?: string;
  zipCode?: string;
  isActive?: boolean;
}

export interface PricingPlan {
  _id?: string;
  planName: string;
  description: string;
  dailyDiscountPercent: number;
  weeklyDiscountPercent: number;
  monthlyDiscountPercent: number;
  isActive?: boolean;
}

export interface Booking {
  _id?: string;
  user: string | User | any;
  vehicle: string | Vehicle | any;
  startDate: string;
  endDate: string;
  bookingStatus: 'Pending' | 'Approved' | 'Rejected' | 'Paid' | 'Active' | 'Completed' | 'Cancelled';
  totalAmount: number;
  rejectionReason?: string;
  createdAt?: string;
}

export interface SystemMetrics {
  totalUsers: number;
  totalVehicles: number;
  totalBookings: number;
  grossRevenue: number;
  activeUtilizationRate: number;
}

export interface AnalyticsData {
  metrics: SystemMetrics;
  dbStatus: {
    connected: boolean;
    provider: string;
  };
}

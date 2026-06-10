import axios from 'axios';
import { User, Vehicle, Booking, LocationDepot, PricingPlan } from '../types.js';

// Base API URL linked directly with our Custom Express Server
const API_URL = '/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure Axios request interceptor to automatically add the Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Configure response interceptor to handle session expiration cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token is expired or corrupt - remove localStorage parameters
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Let the application capture unauthorized state changes smoothly
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async register(payload: any) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  },

  async login(payload: any) {
    const res = await api.post('/auth/login', payload);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async logout() {
    const res = await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return res.data;
  },
};

export const vehicleService = {
  async getAll(params?: any) {
    const res = await api.get('/vehicles', { params });
    return res.data;
  },

  async getById(id: string) {
    const res = await api.get(`/vehicles/${id}`);
    return res.data;
  },

  async create(payload: Partial<Vehicle>) {
    const res = await api.post('/vehicles', payload);
    return res.data;
  },

  async update(id: string, payload: Partial<Vehicle>) {
    const res = await api.put(`/vehicles/${id}`, payload);
    return res.data;
  },

  async updateStatus(id: string, status: string) {
    const res = await api.patch(`/vehicles/${id}/status`, { availabilityStatus: status });
    return res.data;
  },

  async delete(id: string) {
    const res = await api.delete(`/vehicles/${id}`);
    return res.data;
  },
};

export const bookingService = {
  async create(payload: { vehicle: string; startDate: string; endDate: string }) {
    const res = await api.post('/bookings', payload);
    return res.data;
  },

  async getCustomerBookings() {
    const res = await api.get('/bookings/customer');
    return res.data;
  },

  async getAgencyBookings() {
    const res = await api.get('/bookings/agency');
    return res.data;
  },

  async updateStatus(id: string, bookingStatus: string, rejectionReason?: string) {
    const res = await api.patch(`/bookings/${id}/state`, { bookingStatus, rejectionReason });
    return res.data;
  },
};

export const locationService = {
  async getAll() {
    const res = await api.get('/locations');
    return res.data;
  },

  async create(payload: Partial<LocationDepot>) {
    const res = await api.post('/locations', payload);
    return res.data;
  },
};

export const pricingService = {
  async getAll() {
    const res = await api.get('/pricing');
    return res.data;
  },

  async create(payload: Partial<PricingPlan>) {
    const res = await api.post('/pricing', payload);
    return res.data;
  },
};

export const adminService = {
  async getAnalytics() {
    const res = await api.get('/admin/analytics');
    return res.data;
  },

  async getVerificationQueue() {
    const res = await api.get('/admin/verification-queue');
    return res.data;
  },

  async approveVehicle(id: string) {
    const res = await api.patch(`/admin/verify/${id}`);
    return res.data;
  },

  async getUsers() {
    const res = await api.get('/admin/users');
    return res.data;
  },

  async updateSuspension(id: string, isSuspended: boolean) {
    const res = await api.patch(`/admin/users/${id}/suspend`, { isSuspended });
    return res.data;
  },
};

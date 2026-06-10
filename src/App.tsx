import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.js';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import Home from './pages/Home.js';
import { Vehicles } from './pages/Vehicles.js';
import { VehicleDetails } from './pages/VehicleDetails.js';
import { Login } from './pages/Login.js';
import { Register } from './pages/Register.js';
import ProtectedRoute from './components/ProtectedRoute.js';
import { CustomerDashboard } from './pages/customer/Dashboard.js';
import { AgencyDashboard } from './pages/agency/Dashboard.js';
import { AdminDashboard } from './pages/admin/Dashboard.js';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-900">
          
          <Header />

          {/* Primary View Area */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/vehicles" element={<Vehicles />} />
              <Route path="/vehicles/:id" element={<VehicleDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Customer Protected Workspace */}
              <Route 
                path="/customer-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-bookings" 
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Agency / Vehicle Owner Covered Interface */}
              <Route 
                path="/agency-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['Agency']}>
                    <AgencyDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* System Administrator Hub panel */}
              <Route 
                path="/admin-dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Universal Fallback redirect to catalog */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

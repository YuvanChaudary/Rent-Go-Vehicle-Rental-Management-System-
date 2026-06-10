import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingService } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.js';
import { Booking } from '../../types.js';
import { 
  Calendar, 
  MapPin, 
  User as UserIcon, 
  Phone, 
  Sliders, 
  Mail, 
  Lock, 
  Settings, 
  Activity, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  FileText
} from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadBookings() {
      try {
        const res = await bookingService.getCustomerBookings();
        if (res.success && res.data) {
          setBookings(res.data);
        }
      } catch (err: any) {
        setErrorMsg('Failed to sync booking schedules registry');
      } finally {
        setLoading(false);
      }
    }
    loadBookings();
  }, [successMsg]);

  const handleCancelBooking = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this lease reservation? This action is irreversible.')) {
      return;
    }
    setLoading(true);
    try {
      const res = await bookingService.updateStatus(id, 'Cancelled');
      if (res.success) {
        setSuccessMsg(`Reservation cancelled successfully at backend states`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Error occurred while processing cancellation');
      setTimeout(() => setErrorMsg(null), 5000);
    } finally {
      setLoading(false);
    }
  };

  const setTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  const getStatusBadge = (status: Booking['bookingStatus']) => {
    switch (status) {
      case 'Pending':
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-amber-500/10 text-amber-500 border border-amber-500/15 rounded-lg font-bold">Pending Approval</span>;
      case 'Approved':
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-blue-500/10 text-blue-400 border border-blue-500/15 rounded-lg font-bold">Approved</span>;
      case 'Active':
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 rounded-lg font-bold">Active Contract</span>;
      case 'Completed':
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 rounded-lg font-bold">Concluded</span>;
      case 'Rejected':
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-red-500/10 text-red-400 border border-red-500/15 rounded-lg font-bold">Rejected</span>;
      case 'Cancelled':
      default:
        return <span className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-mono bg-slate-900 text-slate-500 border border-slate-800 rounded-lg font-bold">Cancelled</span>;
    }
  };

  // Metrical summary values
  const totalBookings = bookings.length;
  const activeBookingsCount = bookings.filter(b => b.bookingStatus === 'Active').length;
  const pendingBookingsCount = bookings.filter(b => b.bookingStatus === 'Pending').length;
  const totalInvested = bookings
    .filter(b => ['Approved', 'Paid', 'Active', 'Completed'].includes(b.bookingStatus))
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="space-y-8 py-4 font-sans max-w-7xl mx-auto">
      
      {/* Account Node Header */}
      <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 filter blur-3xl pointer-events-none"></div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Welcome, {user?.name || 'Customer Partner'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">Client Member Ingress Node: <span className="font-mono text-slate-300">{user?.email}</span></p>
        </div>
        
        <div className="flex gap-2 font-mono text-xs uppercase">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-bold">
            Customer Dashboard
          </span>
        </div>
      </div>

      {/* Inline Sub-Tab navigation items */}
      <div className="flex border-b border-slate-900 gap-1.5 pb-px">
        {[
          { id: 'dashboard', label: 'Hub Overview', icon: Sliders },
          { id: 'bookings', label: 'Lease Orders', icon: FileText },
          { id: 'profile', label: 'My Profile', icon: UserIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`px-4 py-2 text-xs font-mono font-medium border-b-2 flex items-center gap-2 transition-all ${
                activeTab === tab.id
                  ? 'border-amber-500 text-amber-500 bg-amber-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Notifications Drawer */}
      {(errorMsg || successMsg) && (
        <div className="font-mono text-xs">
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-3">
              <AlertTriangle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-2xl flex items-center gap-3">
              <CheckCircle className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* 1. Hub Overview Tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Service Matrix panels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-2">
            
            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Total Bookings</span>
              <p className="text-2xl font-black text-white mt-1">{totalBookings}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Rides Logged in Platform</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Lease Approvals Pending</span>
              <p className="text-2xl font-black text-amber-500 mt-1">{pendingBookingsCount}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Awaiting Owner verification</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Active Operations</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">{activeBookingsCount}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Current active rentals</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Platform Total Rent</span>
              <p className="text-2xl font-black text-indigo-400 mt-1">${totalInvested}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Financial volume processed</span>
            </div>

          </div>

          {/* Featured items shortcut */}
          <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 filter blur-2xl pointer-events-none"></div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">Quick Operations</h3>
            <p className="text-sm text-white font-bold mt-2">Need to book another vehicle depot route?</p>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">Select from over 10 active 2-wheeler and 4-wheeler listings across local terminals.</p>
            <a 
              href="/vehicles" 
              className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold rounded-xl block w-fit"
            >
              Browse Global Catalog
            </a>
          </div>

        </div>
      )}

      {/* 2. My Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center gap-2 py-10 justify-center">
              <Clock className="w-5 h-5 animate-spin text-amber-500" />
              <span className="text-xs text-slate-500 font-mono">Syncing active schedules...</span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-12 text-center text-slate-500">
              <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-2" />
              <p className="text-xs font-mono">No rental reservations registered under this customer profile.</p>
              <a href="/vehicles" className="text-xs font-semibold text-amber-500 underline mt-3 inline-block">Rent your first vehicle</a>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const isCancellable = ['Pending', 'Approved'].includes(booking.bookingStatus);
                const vehicleDetails = booking.vehicle;
                return (
                  <div key={booking._id} className="bg-slate-900/20 border border-slate-900/80 p-5 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-800 transition-all">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-white uppercase">
                          {typeof vehicleDetails === 'object' ? `${vehicleDetails.brand} ${vehicleDetails.vehicleName}` : 'Vehicle listed'}
                        </span>
                        {getStatusBadge(booking.bookingStatus)}
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-slate-400 font-mono text-xs">
                        <span>Pickup: <span className="text-slate-200">{new Date(booking.startDate).toLocaleDateString()}</span></span>
                        <span>Return: <span className="text-slate-200">{new Date(booking.endDate).toLocaleDateString()}</span></span>
                        {typeof vehicleDetails === 'object' && vehicleDetails.vehicleNumber && (
                          <span>License code: <span className="text-slate-200">{vehicleDetails.vehicleNumber}</span></span>
                        )}
                        <span>Total Paid: <span className="text-amber-500 font-bold">${booking.totalAmount}</span></span>
                      </div>

                      {booking.rejectionReason && (
                        <p className="text-red-400 text-[10px] font-mono bg-red-500/5 px-2 py-1 rounded inline-block mt-2">
                          Rejection Reason: {booking.rejectionReason}
                        </p>
                      )}
                    </div>

                    {isCancellable && (
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        className="py-2 px-3 bg-red-500/10 hover:bg-red-500 border border-red-500/15 text-red-400 hover:text-white rounded-xl text-[10px] font-mono font-bold uppercase transition-all"
                      >
                        Cancel Reservation
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. My Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl bg-slate-900/20 border border-slate-900 p-6 rounded-3xl space-y-6">
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">Account Credentials details</h3>
          
          <div className="space-y-4 text-xs font-mono text-slate-400">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UserIcon className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Registered Name</span>
                  <span className="text-white font-bold">{user?.name}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Secure Email Node</span>
                  <span className="text-white font-bold">{user?.email}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Personal Contact</span>
                  <span className="text-white font-bold">{user?.phone || '+1-555-0300'}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Default Operating Address</span>
                  <span className="text-white font-bold">{user?.address || 'San Francisco Hub'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
export { CustomerDashboard };

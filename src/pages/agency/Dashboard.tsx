import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { vehicleService, bookingService, locationService } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.js';
import { Vehicle, Booking, LocationDepot } from '../../types.js';
import { 
  Car, 
  MapPin, 
  Sliders, 
  Calendar, 
  ShieldCheck, 
  PlusCircle, 
  Trash2, 
  Clock, 
  Check, 
  X, 
  Sparkles, 
  TrendingUp, 
  Compass, 
  Gauge, 
  Info, 
  AlertTriangle 
} from 'lucide-react';

export default function AgencyDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [fleet, setFleet] = useState<Vehicle[]>([]);
  const [requests, setRequests] = useState<Booking[]>([]);
  const [locations, setLocations] = useState<LocationDepot[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New vehicle creation form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [vName, setVName] = useState('');
  const [vNumber, setVNumber] = useState('');
  const [vBrand, setVBrand] = useState('');
  const [vModel, setVModel] = useState('');
  const [vYear, setVYear] = useState(2025);
  const [vType, setVType] = useState<'2-wheeler' | '4-wheeler'>('4-wheeler');
  const [vFuel, setVFuel] = useState<'Petrol' | 'Diesel' | 'Electric' | 'Hybrid'>('Electric');
  const [vTrans, setVTrans] = useState<'Manual' | 'Automatic'>('Automatic');
  const [vDaily, setVDaily] = useState(65);
  const [vWeekly, setVWeekly] = useState(380);
  const [vMonthly, setVMonthly] = useState(1350);
  const [vLocation, setVLocation] = useState('');
  const [vImage, setVImage] = useState('');

  // Rejection reason overlay Modal state
  const [rejectingBookingId, setRejectingBookingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    async function loadAgencyPayload() {
      setLoading(true);
      try {
        // 1. Fetch Fleet list
        const fleetRes = await vehicleService.getAll();
        if (fleetRes.success && fleetRes.data) {
          // Filter vehicles owned by current agency context
          const myFleet = fleetRes.data.filter((v: any) => {
            const ownerId = typeof v.owner === 'object' ? v.owner?._id || v.owner?.id : v.owner;
            return ownerId === user?.id || ownerId === user?._id;
          });
          setFleet(myFleet);
        }

        // 2. Fetch Bookings Lease requests
        const requestsRes = await bookingService.getAgencyBookings();
        if (requestsRes.success && requestsRes.data) {
          setRequests(requestsRes.data);
        }

        // 3. Fetch Locations
        const locRes = await locationService.getAll();
        if (locRes.success && locRes.data) {
          setLocations(locRes.data);
          if (locRes.data.length > 0) {
            setVLocation(locRes.data[0]._id || '');
          }
        }
      } catch (err: any) {
        console.warn('Sandbox or offline API syncing indicators:', err.message);
      } finally {
        setLoading(false);
      }
    }
    
    if (user) {
      loadAgencyPayload();
    }
  }, [user, successMsg]);

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName || !vNumber || !vBrand || !vModel || !vLocation) {
      setErrorMsg('Please complete all vehicle parameters before listing');
      return;
    }

    try {
      const payload: Partial<Vehicle> = {
        vehicleName: vName,
        vehicleNumber: vNumber,
        brand: vBrand,
        model: vModel,
        modelYear: vYear,
        vehicleType: vType,
        fuelType: vFuel,
        transmission: vTrans,
        dailyPrice: vDaily,
        weeklyPrice: vWeekly,
        monthlyPrice: vMonthly,
        location: vLocation,
        images: vImage ? [vImage] : ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=700'],
        availabilityStatus: 'Available',
      };

      const res = await vehicleService.create(payload);
      if (res.success) {
        setSuccessMsg(`Vehicle [${vName}] successfully integrated into operational fleet!`);
        setShowAddForm(false);
        // Reset form parameters
        setVName('');
        setVNumber('');
        setVBrand('');
        setVModel('');
        setVImage('');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to list new fleet asset. Verification failed.');
      setTimeout(() => setErrorMsg(null), 5000);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to retire this asset from global registry?')) {
      return;
    }

    try {
      const res = await vehicleService.delete(id);
      if (res.success) {
        setSuccessMsg('Asset retired successfully from agency database records');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Error occurred while deleting asset');
      setTimeout(() => setErrorMsg(null), 5000);
    }
  };

  const handleUpdateAvailability = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Available' ? 'Maintenance' : 'Available';
    try {
      const res = await vehicleService.updateStatus(id, nextStatus);
      if (res.success) {
        setSuccessMsg(`Status set to ${nextStatus} successfully`);
        setTimeout(() => setSuccessMsg(null), 2500);
      }
    } catch (err: any) {
      setErrorMsg('Failed to update asset status metadata');
    }
  };

  const handleProcessRequest = async (id: string, targetStatus: string) => {
    if (targetStatus === 'Rejected' && !revertingReasonInputHandled(id)) {
      return;
    }

    try {
      const res = await bookingService.updateStatus(
        id, 
        targetStatus, 
        targetStatus === 'Rejected' ? rejectionReason : undefined
      );

      if (res.success) {
        setSuccessMsg(`Order updated successfully to: ${targetStatus}`);
        setRejectingBookingId(null);
        setRejectionReason('');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Lifecycle execution state blocked');
      setTimeout(() => setErrorMsg(null), 5000);
    }
  };

  const revertingReasonInputHandled = (id: string) => {
    if (rejectingBookingId !== id) {
      setRejectingBookingId(id);
      return false;
    }
    if (!rejectionReason.trim()) {
      setErrorMsg('Rejection reason required to decline client contracts');
      return false;
    }
    return true;
  };

  const setTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  // Operational metrics
  const totalFleetSize = fleet.length;
  const verifiedFleetSize = fleet.filter(v => v.isApprovedByAdmin).length;
  const pendingRequests = requests.filter(r => r.bookingStatus === 'Pending').length;
  const activeAgreements = requests.filter(r => r.bookingStatus === 'Active').length;
  const estimatedRevenue = requests
    .filter(r => ['Approved', 'Paid', 'Active', 'Completed'].includes(r.bookingStatus))
    .reduce((sum, r) => sum + r.totalAmount, 0);

  return (
    <div className="space-y-8 py-4 font-sans max-w-7xl mx-auto">
      
      {/* Console Header layout */}
      <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 filter blur-3xl pointer-events-none"></div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Console Hub, {user?.name || 'Leasing Operator'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">Agency Operator Ingress Node: <span className="font-mono text-slate-300">{user?.email}</span></p>
        </div>
        
        <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 font-mono text-[10px] font-bold uppercase tracking-wider">
          Operating Depot Verified Link
        </span>
      </div>

      {/* Tabs navigation list */}
      <div className="flex border-b border-slate-900 gap-1.5 pb-px">
        {[
          { id: 'dashboard', label: 'Console Overview', icon: Sliders },
          { id: 'fleet', label: 'Fleet Registry', icon: Car },
          { id: 'requests', label: 'Lease Orders', icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`px-4 py-20 py-2.5 text-xs font-mono font-medium border-b-2 flex items-center gap-2 transition-all ${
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

      {/* Notifications Banner element */}
      {(errorMsg || successMsg) && (
        <div className="font-mono text-xs">
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl flex items-center gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-red-400">{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-2xl flex items-center gap-3">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* 1. Dashboard tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Total Registered Fleet</span>
              <p className="text-2xl font-black text-white mt-1">{totalFleetSize}</p>
              <span className="text-[10px] text-emerald-500 font-mono mt-1 block">● {verifiedFleetSize} Verified Catalog Assets</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Pending Approvals</span>
              <p className="text-2xl font-black text-amber-500 mt-1">{pendingRequests}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Awaiting Agency Verification</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Active Hire Leases</span>
              <p className="text-2xl font-black text-indigo-400 mt-1">{activeAgreements}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">On road leases coordinates</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Gross Operational Revenue</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">${estimatedRevenue}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Cumulative transaction logs</span>
            </div>

          </div>

          <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wide">Fleet Growth Status</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-lg">
                Ensure all vehicles provide real registration numbers and high quality cover photo links. Unapproved assets await Admin compliance reviews before listing publishes dynamically top-side.
              </p>
            </div>
            <button
              onClick={() => setTab('fleet')}
              className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold uppercase rounded-xl flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Register New Asset
            </button>
          </div>
        </div>
      )}

      {/* 2. Fleet Management Tab */}
      {activeTab === 'fleet' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Fleet Operations Management</h3>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-500 text-xs font-mono font-bold uppercase rounded-xl flex items-center gap-2 transition-all"
            >
              {showAddForm ? 'Close Registries Form' : 'Register Vehicle Form'}
            </button>
          </div>

          {/* Add Vehicle Drawer form */}
          {showAddForm && (
            <form onSubmit={handleCreateVehicle} className="bg-slate-900/40 border border-slate-900/80 p-6 rounded-3xl space-y-4 max-w-4xl">
              <div className="border-b border-slate-900 pb-3 flex items-center gap-2 text-amber-500">
                <Sparkles className="w-5 h-5 align-middle" />
                <span className="text-xs font-mono font-bold uppercase">Asset Credentials Form</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Vehicle Name *</label>
                  <input 
                    type="text" 
                    placeholder="Tesla Model S"
                    value={vName} 
                    onChange={e => setVName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none focus:border-amber-500" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Brand *</label>
                  <input 
                    type="text" 
                    placeholder="Tesla"
                    value={vBrand} 
                    onChange={e => setVBrand(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none focus:border-amber-500" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Model Name *</label>
                  <input 
                    type="text" 
                    placeholder="Performance 2026"
                    value={vModel} 
                    onChange={e => setVModel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none focus:border-amber-500" required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Registration Code *</label>
                  <input 
                    type="text" 
                    placeholder="7XYZ123"
                    value={vNumber} 
                    onChange={e => setVNumber(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none focus:border-amber-500" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Manufacturing Year</label>
                  <input 
                    type="number" 
                    value={vYear} 
                    onChange={e => setVYear(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Type</label>
                  <select
                    value={vType} 
                    onChange={e => setVType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono"
                  >
                    <option value="4-wheeler">4-wheeler</option>
                    <option value="2-wheeler">2-wheeler</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Transmission</label>
                  <select
                    value={vTrans} 
                    onChange={e => setVTrans(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Daily Cap Price ($) *</label>
                  <input 
                    type="number" 
                    value={vDaily} 
                    onChange={e => setVDaily(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Weekly Cap Price ($) *</label>
                  <input 
                    type="number" 
                    value={vWeekly} 
                    onChange={e => setVWeekly(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Monthly Cap Price ($) *</label>
                  <input 
                    type="number" 
                    value={vMonthly} 
                    onChange={e => setVMonthly(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono" required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Operating Location depot *</label>
                  <select
                    value={vLocation}
                    onChange={e => setVLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono" required
                  >
                    {locations.length === 0 ? (
                      <option value="">No depots mapped at backend</option>
                    ) : (
                      locations.map(l => (
                        <option key={l._id} value={l._id}>{l.name} - {l.city}</option>
                      ))
                    )}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">Platform Cover Image Reference Link</label>
                  <input 
                    type="text" 
                    placeholder="https://images.unsplash.com/photo-..."
                    value={vImage} 
                    onChange={e => setVImage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-3 font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-6 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold uppercase rounded-xl tracking-wider select-none"
              >
                Publish New Listing Request
              </button>
            </form>
          )}

          {/* Render Fleet items list */}
          {fleet.length === 0 ? (
            <div className="bg-slate-900/10 border border-slate-900 p-12 text-center rounded-3xl">
              <Car className="w-8 h-8 mx-auto text-slate-700 mb-2" />
              <p className="text-xs font-mono text-slate-500">No vehicle assets registered under your operating agency credentials.</p>
              <button onClick={() => setShowAddForm(true)} className="text-amber-500 text-xs font-semibold underline mt-2 block mx-auto">Register one now</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fleet.map((v) => (
                <div key={v._id} className="bg-slate-900/20 border border-slate-900 rounded-3xl p-5 flex gap-4 items-start relative hover:border-slate-800 transition-all">
                  <div className="w-20 h-20 bg-slate-950 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={v.images[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=300'} alt={v.vehicleName} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap justify-between pr-8">
                      <span className="text-xs font-bold text-white truncate max-w-[150px]">{v.vehicleName}</span>
                      <span className={`px-2 py-0.5 text-[8.5px] font-mono border rounded font-semibold uppercase ${
                        v.isApprovedByAdmin
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/15'
                      }`}>
                        {v.isApprovedByAdmin ? 'Approved' : 'Pending Verification'}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono space-y-1">
                      <p>License: <span className="text-slate-200">{v.vehicleNumber}</span></p>
                      <p>Rates: <span className="text-amber-500 font-bold">${v.dailyPrice} / day</span> • <span className="text-slate-300 font-semibold">${v.weeklyPrice} / week</span></p>
                    </div>

                    <div className="pt-2 flex items-center gap-2 text-[10px] font-mono">
                      <button
                        onClick={() => handleUpdateAvailability(v._id!, v.availabilityStatus)}
                        className={`px-2.5 py-1 border rounded transition-all font-semibold uppercase ${
                          v.availabilityStatus === 'Available'
                            ? 'bg-emerald-500/15 border-emerald-500/20 text-emerald-400 hover:bg-amber-500/5'
                            : 'bg-red-500/10 border-red-500/20 text-red-500 hover:bg-emerald-500/5'
                        }`}
                      >
                        {v.availabilityStatus} : Block / Toggle
                      </button>

                      <button
                        onClick={() => handleDeleteVehicle(v._id!)}
                        className="p-1 text-slate-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Booking requests Tab */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Client lease validation queries</h3>

          {requests.length === 0 ? (
            <div className="bg-slate-900/10 border border-slate-900 p-12 text-center rounded-3xl">
              <Calendar className="w-8 h-8 mx-auto text-slate-700 mb-2" />
              <p className="text-xs font-mono text-slate-500 font-bold">No incoming operations queries lodged under your registered fleet.</p>
            </div>
          ) : (
            <div className="space-y-4 font-mono text-xs">
              {requests.map((req) => {
                const client = req.user;
                const vehicle = req.vehicle;
                return (
                  <div key={req._id} className="bg-slate-900/30 border border-slate-950 p-5 rounded-3xl space-y-4 hover:border-slate-800 transition-all">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-white uppercase">Order: #{req._id?.slice(-6)}</span>
                          <span className="px-2 py-0.5 text-[9px] bg-slate-950 text-amber-500 font-bold border border-amber-500/15 rounded uppercase">
                            Status: {req.bookingStatus}
                          </span>
                        </div>
                        <p className="text-slate-300">Vehicle: <span className="text-white font-bold">{typeof vehicle === 'object' ? vehicle?.vehicleName : 'My Fleet'}</span></p>
                        <p className="text-slate-400 text-[11px]">Client: <span className="text-slate-200">{typeof client === 'object' ? client?.name : 'User Partner'} ({typeof client === 'object' ? client?.email : 'No email'})</span></p>
                        <p className="text-[11px] text-slate-400">Duration: <span className="text-slate-200 font-semibold">{new Date(req.startDate).toLocaleDateString()}</span> to <span className="text-slate-200 font-semibold">{new Date(req.endDate).toLocaleDateString()}</span></p>
                      </div>

                      <div className="text-right flex flex-col items-start sm:items-end gap-1.5 self-center sm:self-auto">
                        <span className="text-[9px] text-slate-500 block uppercase">Quote Price</span>
                        <span className="text-lg font-black text-white font-mono">${req.totalAmount}</span>
                      </div>

                    </div>

                    {/* Operational action buttons */}
                    {req.bookingStatus === 'Pending' && (
                      <div className="pt-2 border-t border-slate-950/80 flex items-center gap-3">
                        <button
                          onClick={() => handleProcessRequest(req._id!, 'Approved')}
                          className="py-1.5 px-3 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold rounded-lg border border-emerald-500/20 text-[10px] uppercase transition-all"
                        >
                          Approve Route
                        </button>

                        <button
                          onClick={() => handleProcessRequest(req._id!, 'Rejected')}
                          className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold rounded-lg border border-red-500/20 text-[10px] uppercase transition-all"
                        >
                          Decline Request
                        </button>
                      </div>
                    )}

                    {req.bookingStatus === 'Approved' && (
                      <div className="pt-2 border-t border-slate-950/80 flex items-center gap-3">
                        <button
                          onClick={() => handleProcessRequest(req._id!, 'Active')}
                          className="py-1.5 px-3 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white font-bold rounded-lg border border-indigo-500/20 text-[10px] uppercase transition-all"
                        >
                          Mark Active / Handover keys
                        </button>
                      </div>
                    )}

                    {req.bookingStatus === 'Active' && (
                      <div className="pt-2 border-t border-slate-950/80 flex items-center gap-3">
                        <button
                          onClick={() => handleProcessRequest(req._id!, 'Completed')}
                          className="py-1.5 px-3 bg-blue-500/10 hover:bg-blue-500 text-blue-400 hover:text-white font-bold rounded-lg border border-blue-500/20 text-[10px] uppercase transition-all"
                        >
                          Mark Concluded / Return Vehicle
                        </button>
                      </div>
                    )}

                    {/* Reject reason input prompt overlay */}
                    {rejectingBookingId === req._id && (
                      <div className="bg-slate-950 p-3 rounded-2xl border border-slate-900 space-y-2">
                        <span className="text-[9px] text-slate-500 uppercase block">Decline context phrase detail</span>
                        <input
                          type="text"
                          placeholder="Provide rejection rationale (e.g. license requirements, license overlap conflict)..."
                          value={rejectionReason}
                          onChange={e => setRejectionReason(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-2.5 focus:outline-none"
                        />
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
export { AgencyDashboard };

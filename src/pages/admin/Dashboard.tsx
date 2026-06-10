import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminService, locationService, pricingService } from '../../services/api.js';
import { User, Vehicle, LocationDepot, PricingPlan, AnalyticsData } from '../../types.js';
import { 
  ShieldCheck, 
  Users, 
  Car, 
  MapPin, 
  CheckSquare, 
  BarChart, 
  AlertTriangle, 
  Check, 
  Lock, 
  Unlock, 
  TrendingUp, 
  Sliders, 
  Compass, 
  Database,
  PlusCircle,
  HelpCircle 
} from 'lucide-react';

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'analytics';

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [pendingQueue, setPendingQueue] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [allLocations, setAllLocations] = useState<LocationDepot[]>([]);
  const [allPricing, setAllPricing] = useState<PricingPlan[]>([]);

  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal creation states
  const [showLocForm, setShowLocForm] = useState(false);
  const [locName, setLocName] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locState, setLocState] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locZip, setLocZip] = useState('');

  const [showPriceForm, setShowPriceForm] = useState(false);
  const [priceName, setPriceName] = useState('');
  const [priceDesc, setPriceDesc] = useState('');
  const [priceDaily, setPriceDaily] = useState(5);
  const [priceWeekly, setPriceWeekly] = useState(15);
  const [priceMonthly, setPriceMonthly] = useState(30);

  useEffect(() => {
    async function loadAdminState() {
      setLoading(true);
      try {
        // 1. Fetch Analytics reports
        const analyRes = await adminService.getAnalytics();
        if (analyRes.success && analyRes.data) {
          setAnalytics(analyRes.data);
        }

        // 2. Fetch Pending Verification Queue
        const queueRes = await adminService.getVerificationQueue();
        if (queueRes.success && queueRes.data) {
          setPendingQueue(queueRes.data);
        }

        // 3. Fetch System Users array
        const usersRes = await adminService.getUsers();
        if (usersRes.success && usersRes.data) {
          setUsers(usersRes.data);
        }

        // 4. Fetch Locations depot
        const locRes = await locationService.getAll();
        if (locRes.success && locRes.data) {
          setAllLocations(locRes.data);
        }

        // 5. Fetch Pricing plans
        const pricingRes = await pricingService.getAll();
        if (pricingRes.success && pricingRes.data) {
          setAllPricing(pricingRes.data);
        }
      } catch (err: any) {
        console.warn('Sandbox or offline API syncing indicators:', err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAdminState();
  }, [successMsg]);

  const handleApproveVehicle = async (id: string, name: string) => {
    try {
      const res = await adminService.approveVehicle(id);
      if (res.success) {
        setSuccessMsg(`Vehicle [${name}] successfully verified and activated for public booking!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg('Failed to process vehicle approval');
      setTimeout(() => setErrorMsg(null), 4000);
    }
  };

  const handleToggleSuspension = async (id: string, currentStatus: string | undefined) => {
    const isCurrentlySuspended = currentStatus === 'Suspended';
    try {
      const res = await adminService.updateSuspension(id, !isCurrentlySuspended);
      if (res.success) {
        setSuccessMsg(`User suspension status switched successfully!`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg('Suspension state change failed');
      setTimeout(() => setErrorMsg(null), 4000);
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName || !locCity || !locState || !locAddress || !locZip) {
      setErrorMsg('Required fields missing on Location Depot form (including Zip and Address)');
      return;
    }
    try {
      const res = await locationService.create({ 
        name: locName, 
        city: locCity, 
        state: locState, 
        address: locAddress,
        zipCode: locZip
      });
      if (res.success) {
        setSuccessMsg(`Depot node [${locName}] successfully listed!`);
        setShowLocForm(false);
        setLocName('');
        setLocCity('');
        setLocState('');
        setLocAddress('');
        setLocZip('');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.response?.data?.error?.message || 'Location setup failed');
    }
  };

  const handleCreatePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!priceName || !priceDesc) {
      setErrorMsg('Required fields missing on Pricing plan form');
      return;
    }
    try {
      const res = await pricingService.create({
        planName: priceName,
        description: priceDesc,
        dailyDiscountPercent: priceDaily,
        weeklyDiscountPercent: priceWeekly,
        monthlyDiscountPercent: priceMonthly,
      });
      if (res.success) {
        setSuccessMsg(`Discount structure Plan [${priceName}] published!`);
        setShowPriceForm(false);
        setPriceName('');
        setPriceDesc('');
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      setErrorMsg('Pricing plan creation failed');
    }
  };

  const setTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  // Metrical summary fallbacks
  const metrics = analytics?.metrics || {
    totalUsers: users.length,
    totalVehicles: 12,
    totalBookings: 8,
    grossRevenue: 980,
    activeUtilizationRate: 25,
  };

  return (
    <div className="space-y-8 py-4 font-sans max-w-7xl mx-auto">
      
      {/* Admin Head Banner */}
      <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 filter blur-3xl pointer-events-none"></div>
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500 stroke-[2]" /> Platform Operations Console Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Global Database Status: <span className="font-mono text-indigo-400">{analytics?.dbStatus.connected ? 'At Cluster Sync' : 'Virtual InMemory'}</span>
          </p>
        </div>
        
        <span className="px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/15 text-red-500 font-mono text-[10px] font-bold uppercase tracking-wider">
          Root Administrator Authority
        </span>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-900 gap-1.5 pb-px">
        {[
          { id: 'analytics', label: 'Systems Diagnostics', icon: BarChart },
          { id: 'queue', label: `Pending Listings (${pendingQueue.length})`, icon: CheckSquare },
          { id: 'users', label: 'Users Matrix', icon: Users },
          { id: 'depots', label: 'Terminal Depot Nodes', icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-mono font-medium border-b-2 flex items-center gap-2 transition-all ${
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
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-2xl flex items-center gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400 animate-bounce" />
              <span>{errorMsg}</span>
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

      {/* 1. Systems Diagnostics / Analytics Reports */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Core Users Count</span>
              <p className="text-2xl font-black text-white mt-1">{metrics.totalUsers}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Platform Members</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Global Platform Fleet</span>
              <p className="text-2xl font-black text-white mt-1">{metrics.totalVehicles}</p>
              <span className="text-[10px] text-amber-500 font-mono mt-1 block">Vehicles Enrolled</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Total Rent Contracts</span>
              <p className="text-2xl font-black text-white mt-1">{metrics.totalBookings}</p>
              <span className="text-[10px] text-indigo-400 font-mono mt-1 block">Ride reservations schedules</span>
            </div>

            <div className="bg-slate-900/30 border border-slate-900 p-5 rounded-2xl">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Accumulated Revenues</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">${metrics.grossRevenue}</p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">Processed transaction cycles</span>
            </div>

          </div>

          {/* Simple Vector Utilization Indicator */}
          <div className="bg-slate-900/20 border border-slate-900/80 p-6 rounded-3xl space-y-4">
            <div>
              <span className="text-xs font-mono text-amber-500 font-bold uppercase block tracking-wider">Asset Utilization Coefficient</span>
              <p className="text-sm font-bold text-white mt-1">Real-Time Operational Fleet Usage Rate</p>
            </div>
            
            <div className="relative pt-1 font-mono text-xs text-slate-400">
              <div className="flex h-5 items-center justify-between font-semibold mb-2">
                <span>Active Leased assets ratio</span>
                <span className="text-white font-bold">{metrics.activeUtilizationRate}%</span>
              </div>
              <div className="overflow-hidden h-2.5 rounded bg-slate-950 flex border border-slate-900">
                <div 
                  style={{ width: `${metrics.activeUtilizationRate}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-amber-500 to-amber-600 rounded"
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Verification Queue / Vehicles validation */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Compliance queue list</h3>

          {pendingQueue.length === 0 ? (
            <div className="bg-slate-900/10 border border-slate-900/80 p-12 text-center rounded-3xl text-slate-500 font-mono">
              <CheckSquare className="w-8 h-8 mx-auto text-slate-700 mb-2" />
              <p className="text-xs font-bold leading-normal">Operational Queue is empty. No pending agency listings require audit review.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingQueue.map((v) => (
                <div key={v._id} className="bg-slate-900/20 border border-slate-900 rounded-3xl p-5 flex gap-4 hover:border-slate-800 transition-all">
                  <div className="w-16 h-16 bg-slate-950 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={v.images[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=300'} alt={v.vehicleName} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 space-y-1.5 min-w-0 font-mono text-xs text-slate-400">
                    <h4 className="font-bold text-white uppercase">{v.vehicleName}</h4>
                    <p>Licence/VIN: <span className="text-slate-100">{v.vehicleNumber}</span></p>
                    <p>Base Pricing: <span className="text-amber-500 font-bold">${v.dailyPrice} / day</span></p>
                    
                    <button
                      onClick={() => handleApproveVehicle(v._id!, v.vehicleName)}
                      className="py-1 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-[9.5px] uppercase mt-2 select-none"
                    >
                      Verify and Activate Listing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. System Users List Matrix */}
      {activeTab === 'users' && (
        <div className="space-y-4 font-mono text-xs">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">User Identity Matrix registry</h3>

          {users.length === 0 ? (
            <div className="p-8 text-center bg-slate-900 text-slate-500">
              No authenticated users are logged context-side.
            </div>
          ) : (
            <div className="bg-slate-905/30 border border-slate-900 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-900">
                  <thead className="bg-slate-950">
                    <tr className="text-left text-[9.5px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-4">Account Member</th>
                      <th className="px-5 py-4">Role Coordinates</th>
                      <th className="px-5 py-4">Status Map</th>
                      <th className="px-5 py-4 text-right">Actions Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/60 font-medium">
                    {users.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-900/10 text-slate-300">
                        <td className="px-5 py-3.5">
                          <p className="text-white font-bold">{item.name}</p>
                          <p className="text-[10px] text-slate-500">{item.email}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[9px] bg-slate-900 border border-slate-800 text-amber-500 font-bold">
                            {item.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            item.status === 'Suspended'
                              ? 'bg-red-500/15 text-red-400'
                              : 'bg-emerald-500/15 text-emerald-400'
                          }`}>
                            {item.status || 'Active'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {item.role !== 'Admin' && (
                            <button
                              onClick={() => handleToggleSuspension(item._id!, item.status)}
                              className={`py-1 px-2.5 rounded-lg text-[9px] font-bold uppercase transition flex items-center gap-1.5 ml-auto border ${
                                item.status === 'Suspended'
                                  ? 'bg-emerald-500/10 border-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950'
                                  : 'bg-red-500/10 border-red-500/15 text-red-400 hover:bg-red-500 hover:text-white'
                              }`}
                            >
                              {item.status === 'Suspended' ? (
                                <>
                                  <Unlock className="w-3 h-3" /> Lift Suspension
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" /> Suspend Account
                                </>
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Mapped Location Depots List */}
      {activeTab === 'depots' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400">Terminal Depot Hubs Coordinates</h3>
            <button
              onClick={() => setShowLocForm(!showLocForm)}
              className="py-2.5 px-3.5 bg-slate-900 border border-slate-800 text-amber-500 hover:text-amber-400 text-xs font-mono font-bold uppercase rounded-xl flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4" /> Add Terminal Depot
            </button>
          </div>

          {showLocForm && (
            <form onSubmit={handleAddLocation} className="bg-slate-900/40 border border-slate-900 p-5 rounded-3xl space-y-4 max-w-lg">
              <span className="text-xs font-mono font-bold text-white uppercase block border-b border-slate-900 pb-2">New Depot Node Form</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Depot Terminal Name *</label>
                  <input 
                    type="text" 
                    placeholder="Downtown Terminal A"
                    value={locName} 
                    onChange={e => setLocName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-2.5 font-mono focus:outline-none" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">City coordinates *</label>
                  <input 
                    type="text" 
                    placeholder="San Francisco"
                    value={locCity} 
                    onChange={e => setLocCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-2.5 font-mono focus:outline-none" required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">State / Region *</label>
                  <input 
                    type="text" 
                    placeholder="CA"
                    value={locState} 
                    onChange={e => setLocState(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-2.5 font-mono focus:outline-none" required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Specific Address line *</label>
                  <input 
                    type="text" 
                    placeholder="123 Market St"
                    value={locAddress} 
                    onChange={e => setLocAddress(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-2.5 font-mono focus:outline-none" required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">ZIP / Postal Code *</label>
                <input 
                  type="text" 
                  placeholder="94103"
                  value={locZip} 
                  onChange={e => setLocZip(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl p-2.5 font-mono focus:outline-none" required
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-mono font-bold text-xs uppercase rounded-xl"
              >
                Assemble Depot Hub Node
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {allLocations.map((l) => (
              <div key={l._id} className="bg-slate-900/10 border border-slate-900 p-4 rounded-2xl font-mono text-xs">
                <MapPin className="w-4 h-4 text-amber-500 mb-2" />
                <p className="font-bold text-white text-sm">{l.name}</p>
                <p className="text-[11px] text-slate-400 mt-1">{l.address}</p>
                <p className="text-[10px] text-zinc-500 mt-1 uppercase font-semibold">{l.city}, {l.state}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
export { AdminDashboard };

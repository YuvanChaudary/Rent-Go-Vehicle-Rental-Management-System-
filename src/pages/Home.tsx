import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { vehicleService } from '../services/api.js';
import { Vehicle } from '../types.js';
import { 
  Car, 
  Search, 
  MapPin, 
  SlidersHorizontal, 
  ShieldCheck, 
  TrendingUp, 
  Clock, 
  Award,
  ArrowRight,
  Compass
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick search criteria variables
  const [vehicleType, setVehicleType] = useState<'any' | '2-wheeler' | '4-wheeler'>('any');
  const [city, setCity] = useState('');

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await vehicleService.getAll();
        if (res.success && res.data) {
          // Take up to 3 approved & available vehicles for showcase
          const approved = res.data.filter((v: Vehicle) => v.isApprovedByAdmin && v.availabilityStatus === 'Available');
          setFeaturedVehicles(approved.slice(0, 3));
        }
      } catch (err) {
        console.error('Featured vehicles failed to fetch', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    let queryParams = new URLSearchParams();
    if (vehicleType !== 'any') {
      queryParams.set('type', vehicleType);
    }
    if (city) {
      queryParams.set('city', city);
    }
    navigate(`/vehicles?${queryParams.toString()}`);
  };

  return (
    <div className="space-y-16 py-6 font-sans">
      
      {/* 1. Immersive Hero Landing and Filter Panel */}
      <section className="relative rounded-3xl bg-slate-900/10 border border-slate-900/60 overflow-hidden py-16 px-6 md:px-12 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
        
        <div className="max-w-3xl text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-mono font-bold uppercase tracking-wider mb-6">
            <Compass className="w-3.5 h-3.5" /> Next-Generation Fleet Portal
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-[1.1] mb-4">
            Rent Premium Fleet, <br />
            <span className="text-amber-500">Optimized Day by Day</span>
          </h2>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed mb-10">
            A centralized vehicle rental platform for two-wheelers and four-wheelers. Experience real-time reservation matching, modular pricing plans, and conflict-free timeline locks.
          </p>
        </div>

        {/* Floating Custom Search Widget Form */}
        <form onSubmit={handleSearch} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl md:rounded-3xl shadow-2xl max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Vehicle Type Selection</label>
            <div className="relative">
              <Car className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <select
                value={vehicleType}
                onChange={(e: any) => setVehicleType(e.target.value)}
                className="w-full bg-slate-900/40 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs text-white uppercase font-mono font-bold focus:outline-none focus:border-amber-500"
              >
                <option value="any">Any Model (2W / 4W)</option>
                <option value="4-wheeler">4-wheeler (Cars / SUVs)</option>
                <option value="2-wheeler">2-wheeler (Bikes / Vespas)</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-5">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Depot Area City</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="e.g. San Francisco"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-900/40 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="md:col-span-3 pt-4 md:pt-5">
            <button
              type="submit"
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" /> Scan Fleet
            </button>
          </div>
        </form>
      </section>

      {/* 2. Selling Values / Premium Blocks */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/20 border border-slate-900/80 p-6 rounded-2xl">
          <div className="bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl text-amber-500 w-fit mb-4">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-mono font-bold text-white mb-2 uppercase tracking-wide">Flexible Durations</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Rent by the day, the week, or the month with fully integrated pricing discount structures modeled to adjust based on usage duration.
          </p>
        </div>

        <div className="bg-slate-900/20 border border-slate-900/80 p-6 rounded-2xl">
          <div className="bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl text-amber-500 w-fit mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-mono font-bold text-white mb-2 uppercase tracking-wide">Conflict Validation</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Rest easy knowing our system automatically blocks double bookings on overlap coordinates, maintaining rigid schedules consistency.
          </p>
        </div>

        <div className="bg-slate-900/20 border border-slate-900/80 p-6 rounded-2xl">
          <div className="bg-amber-500/10 border border-amber-500/25 p-3 rounded-xl text-amber-500 w-fit mb-4">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-mono font-bold text-white mb-2 uppercase tracking-wide">Approved Operators</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every vehicle undergoes strict compliance audits by our administrators before publication to guarantee maximum road safety.
          </p>
        </div>
      </section>

      {/* 3. Featured Vehicles Showcase */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-amber-500">Showcase Catalogue</h3>
            <h2 className="text-xl font-bold tracking-tight text-white mt-1">Ready for Active Leases</h2>
          </div>
          <Link
            to="/vehicles"
            className="text-xs font-mono font-bold text-slate-400 hover:text-amber-500 flex items-center gap-1.5 transition-all"
          >
            Review Catalog <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-900/10 border border-slate-900 hover:border-slate-800 rounded-3xl h-64 animate-pulse"></div>
            ))}
          </div>
        ) : featuredVehicles.length === 0 ? (
          <div className="bg-slate-900/20 border border-slate-900 p-8 text-center rounded-3xl">
            <p className="text-xs text-slate-500 font-mono">No approved vehicles are listed as available at this snapshot.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredVehicles.map((vehicle) => (
              <div key={vehicle._id} className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden hover:border-amber-500/20 group transition-all flex flex-col justify-between shadow-lg">
                <div className="h-44 bg-slate-950 relative overflow-hidden">
                  <img
                    src={vehicle.images[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=700'}
                    alt={vehicle.vehicleName}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 px-2 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider backdrop-blur-md bg-slate-950/70 border border-white/10 text-slate-200">
                    {vehicle.vehicleType}
                  </div>
                </div>
                <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                  <div>
                    <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider">{vehicle.brand}</span>
                    <h4 className="text-sm font-bold text-slate-100 group-hover:text-white transition-all mt-0.5">{vehicle.vehicleName}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">Trans: {vehicle.transmission} | Fuel: {vehicle.fuelType}</p>
                  </div>
                  <div className="border-t border-slate-900 pt-3 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 block uppercase">Base Day rate</span>
                      <span className="text-sm font-mono font-semibold text-white">${vehicle.dailyPrice} <span className="text-[10px] text-slate-500">/day</span></span>
                    </div>
                    <Link
                      to={`/vehicles/${vehicle._id}`}
                      className="p-2 bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-slate-400 rounded-lg transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
export { Home };

import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { vehicleService } from '../services/api.js';
import { Vehicle } from '../types.js';
import { 
  Car, 
  MapPin, 
  SlidersHorizontal, 
  Search, 
  Compass, 
  Filter, 
  X,
  Gauge,
  Wallet
} from 'lucide-react';

export default function Vehicles() {
  const [searchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filtered, setFiltered] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter criteria states
  const [searchText, setSearchText] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [fuelType, setFuelType] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(300);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    // Sync initial search query parameters from Home hero search
    const typeQuery = searchParams.get('type');
    if (typeQuery) {
      setSelectedType(typeQuery);
    }
    const cityQuery = searchParams.get('city');
    if (cityQuery) {
      setSearchText(cityQuery);
    }

    async function loadVehicles() {
      try {
        const res = await vehicleService.getAll();
        if (res.success && res.data) {
          // Filter out unapproved vehicles for public catalog representation
          const approved = res.data.filter((v: Vehicle) => v.isApprovedByAdmin);
          setVehicles(approved);
          setFiltered(approved);
        }
      } catch (err) {
        console.error('Failed to load fleet listings:', err);
      } finally {
        setLoading(false);
      }
    }
    loadVehicles();
  }, [searchParams]);

  // Reactive filters pipeline
  useEffect(() => {
    let result = [...vehicles];

    if (searchText) {
      const q = searchText.toLowerCase();
      result = result.filter(
        v => 
          v.vehicleName.toLowerCase().includes(q) || 
          v.brand.toLowerCase().includes(q) || 
          v.model.toLowerCase().includes(q) ||
          (typeof v.location === 'object' && v.location?.city?.toLowerCase().includes(q))
      );
    }

    if (selectedType !== 'all') {
      result = result.filter(v => v.vehicleType === selectedType);
    }

    if (fuelType !== 'all') {
      result = result.filter(v => v.fuelType === fuelType);
    }

    if (maxPrice) {
      result = result.filter(v => v.dailyPrice <= maxPrice);
    }

    setFiltered(result);
  }, [searchText, selectedType, fuelType, maxPrice, vehicles]);

  const clearFilters = () => {
    setSearchText('');
    setSelectedType('all');
    setFuelType('all');
    setMaxPrice(300);
  };

  return (
    <div className="space-y-8 py-4 font-sans">
      
      {/* Page Header */}
      <div>
        <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-amber-500">Global Registry</h3>
        <h2 className="text-2xl font-bold tracking-tight text-white mt-1">Operational Fleet Catalog</h2>
        <p className="text-xs text-slate-400 mt-1">Explore our range of approved two-wheelers and four-wheelers</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Desktop Filter Control Panel (Col span 3) */}
        <aside className="hidden lg:block lg:col-span-3 bg-slate-900/20 border border-slate-903 p-5 rounded-2xl h-fit space-y-6">
          <div className="flex items-center justify-between border-b border-slate-900 pb-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wide text-slate-100 flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500" /> Filter Criteria
            </h4>
            <button 
              onClick={clearFilters}
              className="text-[10px] font-mono text-slate-500 hover:text-amber-500 uppercase transition-all"
            >
              Reset All
            </button>
          </div>

          {/* Type Selection Filter */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Type</span>
            <div className="flex flex-col gap-1.5 font-mono text-xs">
              {['all', '4-wheeler', '2-wheeler'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`text-left px-3 py-1.5 rounded-lg transition-all capitalize ${
                    selectedType === type
                      ? 'bg-amber-500/10 text-amber-500 font-bold border border-amber-500/15'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  {type === 'all' ? 'Any Class' : type}
                </button>
              ))}
            </div>
          </div>

          {/* Fuel selection Filter */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Fuel System</span>
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-805 text-xs rounded-xl px-3 py-2 text-slate-300 font-mono focus:outline-none focus:border-amber-500"
            >
              <option value="all">Any Fuel Type</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          {/* Budget cap slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase tracking-widest">
              <span>Max Day rate</span>
              <span className="text-amber-500 font-bold">${maxPrice}</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="300"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-1 bg-slate-900/60 rounded-lg outline-none"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-600">
              <span>$10</span>
              <span>$300</span>
            </div>
          </div>
        </aside>

        {/* Fleet Listings Grid (Col span 9) */}
        <section className="lg:col-span-9 space-y-6">
          
          {/* Quick Find Search and Mobile Filters Trigger Banner */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search by brand, name, city depot..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full bg-slate-905 border border-slate-900 text-xs font-mono rounded-xl pl-11 pr-4 py-3 placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
              />
            </div>
            
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="lg:hidden flex items-center justify-center gap-2 px-4 py-3 bg-slate-900 text-xs font-mono font-bold rounded-xl border border-slate-800 text-slate-300 hover:text-white"
            >
              <Filter className="w-4 h-4" /> Filters Context
            </button>
          </div>

          {/* Highly Compact Mobile Filters Drawer */}
          {isFilterOpen && (
            <div className="lg:hidden bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                <span className="text-xs font-mono font-bold text-white">Mobile Filter Criteria</span>
                <button onClick={() => setIsFilterOpen(false)} className="text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Type</span>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-2.5 py-2 text-slate-300 font-mono"
                  >
                    <option value="all">Any Class</option>
                    <option value="4-wheeler">4-wheeler</option>
                    <option value="2-wheeler">2-wheeler</option>
                  </select>
                </div>

                <div>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Fuel</span>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs rounded-xl px-2.5 py-2 text-slate-300 font-mono"
                  >
                    <option value="all">Any Fuel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Real Listings Cards mapping */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-slate-900/10 border border-slate-900 rounded-3xl h-72 animate-pulse"></div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-slate-900/10 border border-slate-900 rounded-3xl p-12 text-center flex flex-col items-center gap-3">
              <Compass className="w-8 h-8 text-slate-600 animate-spin" />
              <p className="text-xs text-slate-400 font-mono">No listings found matching specified search constraints.</p>
              <button 
                onClick={clearFilters}
                className="text-xs font-mono text-amber-500 underline font-semibold mt-1"
              >
                Clear Filters Context
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((vehicle) => (
                <Link 
                  key={vehicle._id} 
                  to={`/vehicles/${vehicle._id}`}
                  className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden hover:border-amber-500/20 group transition-all flex flex-col justify-between shadow-xl"
                >
                  <div className="h-44 bg-slate-950 relative overflow-hidden">
                    <img
                      src={vehicle.images[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=700'}
                      alt={vehicle.vehicleName}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider backdrop-blur-md bg-slate-950/70 border border-white/10 text-slate-200">
                      {vehicle.vehicleType}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-amber-500 font-bold uppercase tracking-wider">{vehicle.brand}</span>
                        {vehicle.location && (
                          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-indigo-400 flex-shrink-0" />{' '}
                            {typeof vehicle.location === 'object' ? vehicle.location.city : 'Depot Hub'}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-100 group-hover:text-white transition-all mt-1">{vehicle.vehicleName}</h4>
                      <div className="grid grid-cols-2 gap-y-1.5 mt-3 text-[11px] font-mono text-slate-500">
                        <span className="flex items-center gap-1.5"><Gauge className="w-3.5 h-3.5 stroke-[1.5]" /> {vehicle.fuelType}</span>
                        <span className="flex items-center gap-1.5"><Compass className="w-3.5 h-3.5 stroke-[1.5]" /> {vehicle.transmission}</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-900/80 pt-3.5 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-slate-500 block uppercase">Base Day rate</span>
                        <span className="text-sm font-mono font-bold text-white">${vehicle.dailyPrice} <span className="text-[10.5px] text-slate-500">/day</span></span>
                      </div>
                      
                      <div className="text-[10px] font-mono px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 font-bold">
                        {vehicle.availabilityStatus}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </section>

      </div>

    </div>
  );
}
export { Vehicles };

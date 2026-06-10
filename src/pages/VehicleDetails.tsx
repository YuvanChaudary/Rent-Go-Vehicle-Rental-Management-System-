import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { vehicleService, bookingService } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { Vehicle } from '../types.js';
import { 
  Car, 
  MapPin, 
  Compass, 
  Calendar, 
  DollarSign, 
  Activity, 
  User as UserIcon, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  ArrowLeft,
  Info 
} from 'lucide-react';

export default function VehicleDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Rental calculator parameters
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [calculatedQuote, setCalculatedQuote] = useState<number | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    async function fetchVehicle() {
      if (!id) return;
      try {
        const res = await vehicleService.getById(id);
        if (res.success && res.data) {
          setVehicle(res.data);
        } else {
          setErrorMsg(res.message || 'The specified vehicle profile could not be loaded');
        }
      } catch (err: any) {
        setErrorMsg(err.response?.data?.message || 'Error occurred while loading fleet asset data');
      } finally {
        setLoading(false);
      }
    }
    fetchVehicle();
  }, [id]);

  // Run frontend price quota calculations based on backend formulas
  const updateQuoteBasis = () => {
    if (!vehicle) return;

    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    const totalDays = Math.ceil((eDate.getTime() - sDate.getTime()) / (1000 * 3600 * 24));

    if (totalDays <= 0) {
      setCalculatedQuote(0);
      return;
    }

    // Apply exact pricing formulas as backend
    const months = Math.floor(totalDays / 30);
    let remainder = totalDays % 30;
    const weeks = Math.floor(remainder / 7);
    remainder = remainder % 7;

    const monthlyCost = vehicle.monthlyPrice || (vehicle.dailyPrice * 30 * 0.7);
    const weeklyCost = vehicle.weeklyPrice || (vehicle.dailyPrice * 7 * 0.85);

    let costBasis = 0;
    if (months > 0) {
      costBasis += months * monthlyCost;
    } else if (totalDays >= 20) {
      costBasis = Math.min(totalDays * vehicle.dailyPrice, monthlyCost);
    } else {
      if (weeks > 0) {
        costBasis += weeks * weeklyCost;
      } else if (remainder >= 5) {
        costBasis += Math.min(remainder * vehicle.dailyPrice, weeklyCost);
      } else {
        costBasis += remainder * vehicle.dailyPrice;
      }
    }

    setCalculatedQuote(Math.round(costBasis * 100) / 100);
  };

  useEffect(() => {
    updateQuoteBasis();
  }, [startDate, endDate, vehicle]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!vehicle || !id) return;

    setBookingLoading(true);
    setBookingSuccess(null);
    setBookingError(null);

    try {
      const res = await bookingService.create({
        vehicle: id,
        startDate,
        endDate,
      });

      if (res.success) {
        setBookingSuccess('🎉 Rental reservation recorded successfully! Ready and pending agency confirmation.');
        // Navigate with a timer to dashboard
        setTimeout(() => navigate('/my-bookings'), 2500);
      } else {
        setBookingError(res.message || 'Failed to file booking reservation');
      }
    } catch (err: any) {
      setBookingError(
        err.response?.data?.message || 'Access Denied: Conflicting schedules or restriction block'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Compass className="w-10 h-10 text-amber-500 animate-spin" />
        <p className="text-slate-500 font-mono text-xs uppercase tracking-widest mt-4">Analyzing Fleet Parameters...</p>
      </div>
    );
  }

  if (errorMsg || !vehicle) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center">
        <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-md font-bold text-white uppercase tracking-wider">Loading Error</h3>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">{errorMsg || 'Asset unavailable'}</p>
        <Link to="/vehicles" className="text-xs font-mono text-amber-500 hover:underline mt-6 inline-block font-semibold">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const durationDays = Math.ceil(
    (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 3600 * 24)
  );

  return (
    <div className="py-6 space-y-8 font-sans">
      
      {/* Back to Catalogue */}
      <button 
        onClick={() => navigate('/vehicles')}
        className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-all font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Catalog List
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Vehicle Image and Specs (Col span 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Visual Display */}
          <div className="bg-slate-950 rounded-3xl overflow-hidden border border-slate-900 shadow-2xl relative h-64 md:h-96">
            <img 
              src={vehicle.images[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=1000'} 
              alt={vehicle.vehicleName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-4 left-4 bg-slate-950/85 backdrop-blur border border-white/10 text-white font-mono font-bold text-xs px-3 py-1.5 rounded-full uppercase tracking-wider">
              {vehicle.vehicleType}
            </div>
            
            {vehicle.availabilityStatus !== 'Available' && (
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center">
                <span className="px-6 py-3 border border-red-500/25 bg-red-500/10 text-red-400 text-sm font-mono font-bold rounded-2xl uppercase tracking-widest">
                  Status: {vehicle.availabilityStatus}
                </span>
              </div>
            )}
          </div>

          {/* Asset Info Card */}
          <div className="bg-slate-900/15 border border-slate-900 p-6 rounded-3xl space-y-6">
            <div>
              <span className="text-xs font-mono text-amber-500 font-bold uppercase tracking-widest">{vehicle.brand}</span>
              <h2 className="text-2xl font-black text-white mt-1">{vehicle.vehicleName}</h2>
              <p className="text-xs text-slate-400 mt-1 font-mono">VIN/Registration Number: <span className="text-slate-200">{vehicle.vehicleNumber}</span></p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-900">
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-900 text-center">
                <span className="text-[9px] font-mono text-slate-500 block uppercase">Manufacturing Year</span>
                <span className="text-xs font-mono font-bold text-white">{vehicle.modelYear}</span>
              </div>
              
              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-900 text-center">
                <span className="text-[9px] font-mono text-slate-500 block uppercase">Fuel Standard</span>
                <span className="text-xs font-mono font-bold text-white">{vehicle.fuelType}</span>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-900 text-center">
                <span className="text-[9px] font-mono text-slate-500 block uppercase">Gearbox System</span>
                <span className="text-xs font-mono font-bold text-white">{vehicle.transmission}</span>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-900 text-center">
                <span className="text-[9px] font-mono text-slate-500 block uppercase">Base Hub</span>
                <span className="text-xs font-mono font-bold text-amber-500 truncate block">
                  {typeof vehicle.location === 'object' ? vehicle.location.city : 'Depot'}
                </span>
              </div>
            </div>
          </div>

          {/* Depot Location card details */}
          {typeof vehicle.location === 'object' && vehicle.location && (
            <div className="bg-slate-900/10 border border-slate-900 p-6 rounded-3xl flex items-start gap-4">
              <div className="bg-indigo-500/10 p-3 rounded-2xl text-indigo-400 border border-indigo-500/15">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-mono font-bold uppercase text-slate-100 tracking-wide">Pickup Depot Location Coordinates</h4>
                <p className="text-sm font-bold text-slate-200 mt-1">{vehicle.location.name}</p>
                <p className="text-xs text-slate-400 mt-1">{vehicle.location.address}</p>
                <p className="text-xs font-semibold text-slate-400 mt-1 font-mono">{vehicle.location.city}, {vehicle.location.state}</p>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Custom Pricing Packages and Interactive Calculator (Col span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-slate-900/30 border border-slate-900 rounded-3xl p-6 shadow-xl space-y-6">
            <div>
              <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500" /> Book Reservation
              </h3>
              <p className="text-[11px] text-slate-500 mt-1.5 lead-relaxed">
                Inputs coordinates below. Pricing automatically recalibrates to apply contract discount tiers.
              </p>
            </div>

            {/* Error & Success indicators */}
            {bookingError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-start gap-2.5 font-mono">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            {bookingSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{bookingSuccess}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Pickup Date</label>
                  <input 
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-3 px-3.5 font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">Return Date</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl py-3 px-3.5 font-mono focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Specific pricing matrix summary */}
              <div className="border-t border-slate-900 pt-4 space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Day Count:</span>
                  <span className="text-white font-bold">{durationDays > 0 ? durationDays : '--'} days</span>
                </div>
                
                <div className="flex items-center justify-between text-slate-400">
                  <span>Daily basis:</span>
                  <span className="text-white">${vehicle.dailyPrice} / day</span>
                </div>

                {vehicle.weeklyPrice > 0 && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Weekly rate:</span>
                    <span className="text-amber-500">${vehicle.weeklyPrice} / week</span>
                  </div>
                )}

                {vehicle.monthlyPrice > 0 && (
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Monthly rate:</span>
                    <span className="text-amber-500">${vehicle.monthlyPrice} / month</span>
                  </div>
                )}
              </div>

              {/* Total Calculation quote */}
              <div className="bg-slate-950 p-4 border border-slate-900 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 block uppercase">Total Quoted Rent</span>
                  <span className="text-[10px] text-slate-400 font-mono">Advanced scaling applied</span>
                </div>
                <span className="text-2xl font-black text-white font-mono">${calculatedQuote !== null ? calculatedQuote : '--'}</span>
              </div>

              {user ? (
                user.role === 'Customer' ? (
                  <button
                    type="submit"
                    disabled={bookingLoading || durationDays <= 0 || vehicle.availabilityStatus !== 'Available'}
                    className="w-full py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-900 disabled:text-slate-600 text-slate-950 font-mono font-bold text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {bookingLoading ? 'Filing Request Coordinates...' : 'Request Rental Lease'}
                  </button>
                ) : (
                  <div className="p-3.5 bg-indigo-500/5 border border-indigo-500/20 text-indigo-400 text-xs rounded-xl flex items-start gap-2.5 font-mono">
                    <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Your registered account role [{user.role}] cannot file leases. Change session to Customer to lease.</span>
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    className="w-full py-4 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono font-bold uppercase tracking-widest rounded-2xl text-center block hover:text-white hover:border-slate-700 transition"
                  >
                    Sign In to Request Booking
                  </Link>
                  <p className="text-center text-[10px] text-slate-500 font-mono">You must register an active Session to secure agreements.</p>
                </div>
              )}

            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
export { VehicleDetails };

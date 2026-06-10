import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { User, Phone, MapPin, Mail, Lock, UserPlus, AlertTriangle } from 'lucide-react';

export default function Register() {
  const { register, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<'Customer' | 'Agency'>('Customer');

  const [formLoading, setFormLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setLocalError(null);
    clearError();

    // Field integrity verification
    if (!name || !email || !password || !phone || !address) {
      setLocalError('All fields must be completely filled to register');
      setFormLoading(false);
      return;
    }

    try {
      const res = await register({
        name,
        email,
        password,
        phone,
        address,
        role,
      });

      if (res.success && res.user) {
        if (res.user.role === 'Agency') {
          navigate('/agency-dashboard');
        } else {
          navigate('/customer-dashboard');
        }
      }
    } catch (err: any) {
      setLocalError(err.message || 'Registration failed: email might already exist');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-slate-900/30 border border-slate-900 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500 mb-4">
            <UserPlus className="w-5 h-5 stroke-[2]" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Create Account</h2>
          <p className="text-xs text-slate-400 mt-1.5">Register as a client or list your vehicle collection</p>
        </div>

        {/* Display Error Banner */}
        {(localError || error) && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs mb-6 flex items-start gap-3 font-mono">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-300">Registration Error</p>
              <p className="mt-0.5">{localError || error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Account Role Toggle */}
          <div className="bg-slate-950 p-1 rounded-2xl border border-slate-800 flex">
            <button
              type="button"
              onClick={() => setRole('Customer')}
              className={`flex-1 py-2.5 text-xs font-mono font-bold rounded-xl uppercase transition-all ${
                role === 'Customer'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Customer Node
            </button>
            <button
              type="button"
              onClick={() => setRole('Agency')}
              className={`flex-1 py-2.5 text-xs font-mono font-bold rounded-xl uppercase transition-all ${
                role === 'Agency'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Rental Agency
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="doe@rentigo.com"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input 
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1-555-0300"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Account Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">Mailing / Operating Address</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, City, County, State, ZIP"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className="w-full py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-900 disabled:text-slate-600 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-amber-500/5 mt-4"
          >
            {formLoading ? 'Recording Profile States...' : 'Initiate Platform Registry'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6 font-mono">
          Already registered with us?{' '}
          <Link to="/login" className="text-amber-500 hover:underline">
            Login here
          </Link>
        </p>

      </div>
    </div>
  );
}
export { Register };

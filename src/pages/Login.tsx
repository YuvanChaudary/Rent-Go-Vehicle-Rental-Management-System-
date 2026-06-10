import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function Login() {
  const { login, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setLocalError(null);
    clearError();

    if (!email || !password) {
      setLocalError('All fields are required to secure session access');
      setFormLoading(false);
      return;
    }

    try {
      const res = await login(email, password);
      if (res.success && res.user) {
        // Dynamic route navigation based on authenticated role
        if (res.user.role === 'Admin') {
          navigate('/admin-dashboard');
        } else if (res.user.role === 'Agency') {
          navigate('/agency-dashboard');
        } else {
          navigate('/customer-dashboard');
        }
      }
    } catch (err: any) {
      setLocalError(err.message || 'Validation failure: Check email and password combinations');
    } finally {
      setFormLoading(false);
    }
  };

  // Helper autofill credentials for sandboxed testing
  const setQuickCredentials = (role: 'Customer' | 'Agency' | 'Admin') => {
    if (role === 'Customer') {
      setEmail('customer@rentigo.com');
    } else if (role === 'Agency') {
      setEmail('agency@rentigo.com');
    } else if (role === 'Admin') {
      setEmail('admin@rentigo.com');
    }
    setPassword('password123');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900/30 border border-slate-900 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        
        {/* Background ambience overlay */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500 mb-4">
            <Lock className="w-5 h-5 stroke-[2]" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Security Handshake</h2>
          <p className="text-xs text-slate-400 mt-1.5">Sign in to manage your active lease agreements</p>
        </div>

        {/* Display Error Alert */}
        {(localError || error) && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs mb-6 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-300">Access Blocked</p>
              <p className="text-red-400/80 mt-0.5 font-mono">{localError || error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">Account Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@rentigo.com"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">Passcode Phrase</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-2xl pl-11 pr-4 py-3 text-xs font-mono focus:outline-none focus:border-amber-500 shadow-inner"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-900 disabled:text-slate-600 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-amber-500/5 mt-2 flex items-center justify-center gap-1.5"
          >
            {formLoading ? 'Synchronizing Session' : 'Establish Ingress Link'}
            {!formLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6 md:mt-8 font-mono">
          First time here?{' '}
          <Link to="/register" className="text-amber-500 hover:underline">
            Register Account
          </Link>
        </p>

        {/* Sandboxed Fast Autofill Credentials Drawer */}
        <div className="mt-8 border-t border-slate-900/60 pt-6">
          <div className="text-center mb-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Sandboxed Quick Entry Setup
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-[10px] uppercase">
            <button
              onClick={() => setQuickCredentials('Customer')}
              className="py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 transition-all font-semibold"
            >
              Customer
            </button>
            <button
              onClick={() => setQuickCredentials('Agency')}
              className="py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 transition-all font-semibold"
            >
              Agency
            </button>
            <button
              onClick={() => setQuickCredentials('Admin')}
              className="py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 transition-all font-semibold"
            >
              Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
export { Login };

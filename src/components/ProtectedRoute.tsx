import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { ShieldAlert, Compass } from 'lucide-react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: ('Customer' | 'Agency' | 'Admin')[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center font-sans">
        <div className="relative flex items-center justify-center mb-4">
          <div className="w-12 h-12 rounded-full border-t-2 border-r-2 border-amber-500 animate-spin"></div>
          <Compass className="w-6 h-6 text-amber-500 absolute animate-pulse" />
        </div>
        <p className="text-slate-400 text-xs font-mono tracking-wider animate-pulse uppercase">Syncing Security Credentials...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-slate-100">
        <div className="max-w-md w-full bg-slate-900/40 border border-slate-900 rounded-2xl p-8 text-center shadow-xl">
          <div className="mx-auto w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center text-red-500 mb-6">
            <ShieldAlert className="w-8 h-8 stroke-[2]" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 tracking-tight">Access Restricted</h2>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Your current account credentials are not permitted to inspect this workspace node. Please contact administrator or switch accounts.
          </p>
          <div className="flex flex-col gap-2 font-mono text-xs">
            <a 
              href="/" 
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold transition-all relative overflow-hidden flex items-center justify-center"
            >
              Back to Catalog
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

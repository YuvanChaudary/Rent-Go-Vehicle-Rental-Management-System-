import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { 
  Compass, 
  Menu, 
  X, 
  User as UserIcon, 
  LogOut, 
  Settings, 
  Sliders, 
  Car, 
  Calendar, 
  ShieldCheck, 
  MapPin 
} from 'lucide-react';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  // Define navigation links dynamically based on user role
  const getNavLinks = () => {
    const common = [{ label: 'Find Vehicles', path: '/vehicles', icon: Car }];
    
    if (!user) {
      return [...common];
    }

    if (user.role === 'Customer') {
      return [
        ...common,
        { label: 'My Bookings', path: '/my-bookings', icon: Calendar },
        { label: 'Service Hub', path: '/customer-dashboard', icon: Sliders },
        { label: 'Profile', path: '/profile', icon: UserIcon },
      ];
    }

    if (user.role === 'Agency') {
      return [
        ...common,
        { label: 'Agency Console', path: '/agency-dashboard', icon: Sliders },
        { label: 'Manage Fleet', path: '/agency-dashboard?tab=fleet', icon: Car },
        { label: 'Lease Requests', path: '/agency-dashboard?tab=requests', icon: Calendar },
      ];
    }

    if (user.role === 'Admin') {
      return [
        ...common,
        { label: 'Admin Hub', path: '/admin-dashboard', icon: ShieldCheck },
        { label: 'Users Matrix', path: '/admin-dashboard?tab=users', icon: UserIcon },
        { label: 'Verification Queue', path: '/admin-dashboard?tab=verification', icon: Settings },
      ];
    }

    return common;
  };

  const links = getNavLinks();

  return (
    <header className="border-b border-slate-900 bg-slate-950/85 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Brand Identity Branding */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="bg-gradient-to-tr from-amber-500 to-amber-600 p-2.5 rounded-xl shadow-lg shadow-amber-500/10 transition-transform group-hover:scale-105">
            <Compass className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
              RentiGo 
              <span className="text-[10px] text-amber-500 font-mono tracking-wider font-semibold border border-amber-500/20 bg-amber-500/5 px-2 py-0.5 rounded-full uppercase">
                v1
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Vehicle Fleet Portal</p>
          </div>
        </Link>

        {/* Desktop Navigation Link items */}
        <nav className="hidden md:flex items-center gap-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                to={link.path}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium font-mono flex items-center gap-1.5 transition-all ${
                  isActive(link.path)
                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Credentials / Authenticates Actions panel */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 bg-slate-900/40 p-1.5 pl-3 pr-2.5 rounded-xl border border-slate-900">
              <div className="flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-200 line-clamp-1">{user.name}</span>
                <span className="text-[10px] font-mono text-amber-500 font-semibold">{user.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                title="Sign Out Session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-mono text-slate-300 hover:text-white transition-all font-semibold"
              >
                Session Entry
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-mono font-bold rounded-xl transition-all shadow-lg shadow-amber-500/5 uppercase tracking-wider"
              >
                Register Fleet
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu and triggers */}
        <div className="flex md:hidden items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-400 hover:text-slate-100 bg-slate-900/60 border border-slate-800 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer panel */}
      {mobileMenuOpen && (
        <div className="px-4 py-6 border-t border-slate-900 bg-slate-950 md:hidden flex flex-col gap-4 animate-fade-in">
          <div className="flex flex-col gap-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-xs font-mono font-medium flex items-center gap-2.5 transition-all ${
                    isActive(link.path)
                      ? 'bg-amber-500/10 text-amber-500 border border-amber-500/15'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-900/50 flex flex-col gap-3">
            {user ? (
              <>
                <div className="flex items-center justify-between p-3 bg-slate-900/30 rounded-xl border border-slate-900">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-200">{user.name}</span>
                    <span className="text-[10px] font-mono text-amber-500">{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all text-[10px] font-mono font-bold uppercase"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 border border-slate-800 hover:bg-slate-900/60 rounded-xl text-xs font-mono font-medium text-center text-slate-300"
                >
                  Session Entry
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 rounded-xl text-xs font-mono font-bold text-center text-slate-950 uppercase tracking-widest"
                >
                  Join Us
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
export { Header };

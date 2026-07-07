import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navigation, Bus } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isTracker = location.pathname === '/bus-tracker';

  return (
    <nav className="bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate('/home')} className="flex items-center gap-2 group">
          <Navigation className="w-5 h-5 text-blue-400" />
          <span className="text-white font-extrabold text-xl tracking-tight group-hover:text-blue-400">
            RouteIQ
          </span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/bus-tracker')}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border transition-colors ${
              isTracker
                ? 'bg-orange-500/20 border-orange-500/50 text-orange-300'
                : 'bg-slate-700 border-slate-600 text-slate-400 hover:text-white'
            }`}
          >
            <Bus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bus Tracker</span>
          </button>

          {user && (
            <span className="text-slate-400 text-sm hidden sm:block">
              Hi, <span className="text-slate-200 font-medium">{user.name?.split(' ')[0] || user.email}</span>
            </span>
          )}
          <button
            onClick={handleLogout}
            className="bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-sm px-3 py-1.5 rounded-lg border border-slate-600"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

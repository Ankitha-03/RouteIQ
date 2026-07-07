import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, LocateFixed, Search, Bus, Car, Train } from 'lucide-react';
import Navbar from '../components/Navbar';
import LocationInput from '../components/LocationInput';

const DEFAULT_FROM = { lat: 12.9716, lng: 77.5946, name: 'Bengaluru City Centre' };

const MODES = [
  { Icon: Bus,   label: 'Bus',   color: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
  { Icon: Car,   label: 'Auto',  color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  { Icon: Train, label: 'Metro', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30'   }
];

export default function Home() {
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [fromName, setFromName] = useState('');
  const [toName, setToName] = useState('');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleGeolocate = () => {
    if (!navigator.geolocation) { setGeoError('Geolocation not supported by your browser.'); return; }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords;
        let name = 'My Location';
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data.display_name) name = data.display_name.split(',').slice(0, 2).join(', ');
        } catch { /* use default name */ }
        setFrom({ lat: latitude, lng: longitude, name });
        setFromName(name);
        setLocating(false);
      },
      () => { setGeoError('Could not access your location. Please type it manually.'); setLocating(false); },
      { timeout: 8000 }
    );
  };

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    const resolvedFrom = from || DEFAULT_FROM;
    if (!to) { setError('Please select a destination from the suggestions.'); return; }
    navigate('/results', {
      state: {
        fromLat: resolvedFrom.lat, fromLng: resolvedFrom.lng,
        toLat: to.lat, toLng: to.lng,
        fromName: resolvedFrom.name, toName: to.name
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Hero */}
        <div className="text-center mb-10 max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-3 leading-tight">
            Compare your commute.<br />
            <span className="text-blue-400">Instantly.</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Bus, Auto, or Metro — see fare, time, crowd level and safety side by side.
          </p>
        </div>

        {/* Mode pills */}
        <div className="flex gap-3 mb-8">
          {MODES.map(({ Icon, label, color }) => (
            <div key={label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium ${color}`}>
              <Icon className="w-3.5 h-3.5" /> {label}
            </div>
          ))}
        </div>

        {/* Search Card */}
        <div className="w-full max-w-lg bg-slate-800 rounded-2xl p-6 shadow-2xl border border-slate-700">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* From */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-slate-300 text-sm font-medium">From</label>
                <button
                  type="button"
                  onClick={handleGeolocate}
                  disabled={locating}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 disabled:opacity-50"
                >
                  {locating ? (
                    <>
                      <span className="w-3 h-3 border border-blue-400 border-t-transparent rounded-full animate-spin" />
                      Locating…
                    </>
                  ) : (
                    <><LocateFixed className="w-3 h-3" /> Use my location</>
                  )}
                </button>
              </div>
              <LocationInput
                value={fromName}
                onChange={setFromName}
                onLocationSelect={loc => { setFrom(loc); setFromName(loc.name); }}
                placeholder="Search your current location…"
              />
              {geoError && <p className="text-xs text-red-400 mt-1">{geoError}</p>}
              {!from && !fromName && (
                <p className="text-xs text-slate-500 mt-1">Leave blank to use Bengaluru centre as default</p>
              )}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-700" />
              <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 text-xs">↕</div>
              <div className="flex-1 h-px bg-slate-700" />
            </div>

            {/* To */}
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-1.5">To</label>
              <LocationInput
                value={toName}
                onChange={setToName}
                onLocationSelect={loc => { setTo(loc); setToName(loc.name); }}
                placeholder="Search destination…"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-900/20 border border-red-500/30 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl px-4 py-3.5 text-base mt-1 flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" /> Find Routes
            </button>
          </form>
        </div>

        <p className="text-slate-600 text-xs mt-6">Optimised for Bengaluru · Fares and times are estimates</p>
      </div>
    </div>
  );
}

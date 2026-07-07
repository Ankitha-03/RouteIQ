import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, RefreshCw, Bus, Car, Train, Circle } from 'lucide-react';
import Navbar from '../components/Navbar';
import TransportCard from '../components/TransportCard';
import RecommendationBanner from '../components/RecommendationBanner';
import MapView from '../components/MapView';
import api from '../utils/api';

const MODE_ICONS = { bus: Bus, auto: Car, metro: Train };

function getBestOption(data, inAHurry) {
  const options = [
    (data.bus?.available !== false && !data.bus?.noBusRoute)   ? { mode: 'bus',   time: data.bus.totalTimeMin,   fare: data.bus.fare,   safety: data.bus.safety   } : null,
    data.auto?.available !== false                             ? { mode: 'auto',  time: data.auto.totalTimeMin,  fare: data.auto.fare,  safety: data.auto.safety  } : null,
    data.metro?.available !== false                            ? { mode: 'metro', time: data.metro.totalTimeMin, fare: data.metro.fare, safety: data.metro.safety } : null
  ].filter(Boolean);

  if (!options.length) return null;

  if (inAHurry) {
    const fastest = options.reduce((a, b) => a.time < b.time ? a : b);
    return { ...fastest, reason: 'Fastest option right now — saves you time' };
  }

  const times = options.map(o => o.time);
  const timeDiff = Math.max(...times) - Math.min(...times);

  if (timeDiff < 10) {
    const cheapest = options.reduce((a, b) => a.fare < b.fare ? a : b);
    return { ...cheapest, reason: 'All options are similarly fast — this is the most affordable' };
  }

  const fastest = options.reduce((a, b) => a.time < b.time ? a : b);
  if (fastest.mode === 'metro') return { ...fastest, reason: 'Metro is fastest and always safe — zero surge pricing' };
  if (fastest.mode === 'bus')   return { ...fastest, reason: 'Bus reaches fastest on this route with good coverage' };
  return { ...fastest, reason: 'Quickest door-to-door option right now' };
}

function getSortedModes(data, inAHurry) {
  const all = ['bus', 'auto', 'metro'];
  if (!inAHurry) return all;
  return [...all].sort((a, b) => (data[a]?.totalTimeMin ?? 999) - (data[b]?.totalTimeMin ?? 999));
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inAHurry, setInAHurry] = useState(false);

  const fetchData = useCallback(async () => {
    if (!routeState) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/transit/compare', {
        fromLat: routeState.fromLat, fromLng: routeState.fromLng,
        toLat: routeState.toLat, toLng: routeState.toLng,
        time: new Date().toISOString()
      });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch routes. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, [routeState]);

  useEffect(() => {
    if (!routeState) { navigate('/home'); return; }
    fetchData();
  }, []);

  if (!routeState) return null;

  const best = data ? getBestOption(data, inAHurry) : null;
  const sortedModes = data ? getSortedModes(data, inAHurry) : ['bus', 'auto', 'metro'];
  const modeData = { bus: data?.bus, auto: data?.auto, metro: data?.metro };

  const tableRows = [
    { mode: 'bus',   label: 'Bus',   Icon: Bus,   color: 'text-orange-400' },
    { mode: 'auto',  label: 'Auto',  Icon: Car,   color: 'text-yellow-400' },
    { mode: 'metro', label: 'Metro', Icon: Train, color: 'text-blue-400'   }
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />

      <div className="max-w-6xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Route header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <button
              onClick={() => navigate('/home')}
              className="text-slate-400 hover:text-white text-sm flex items-center gap-1.5 mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to search
            </button>
            <h2 className="text-white font-bold text-xl sm:text-2xl leading-tight">
              {routeState.fromName || 'Your location'}
              <span className="text-slate-500 mx-2">→</span>
              {routeState.toName || 'Destination'}
            </h2>
            {data && (
              <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                ~{data.straightLineDistanceKm} km direct
                <span className="flex items-center gap-1">
                  <Circle className={`w-2 h-2 fill-current ${data.isPeakHour ? 'text-red-400' : 'text-emerald-400'}`} />
                  <span className={data.isPeakHour ? 'text-red-400' : 'text-emerald-400'}>
                    {data.isPeakHour ? 'Peak hours' : 'Off-peak'}
                  </span>
                </span>
                · Updated {formatTime(data.timestamp)}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setInAHurry(h => !h)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium ${
                inAHurry
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-slate-800 border-slate-600 text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4" />
              I&apos;m in a hurry
            </button>

            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-600 bg-slate-800 text-slate-400 hover:text-white text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-500/40 text-red-300 px-5 py-4 rounded-2xl text-sm">{error}</div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Calculating best routes…</p>
          </div>
        )}

        {data && !loading && (
          <>
            <RecommendationBanner best={best} inAHurry={inAHurry} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sortedModes.map((mode, idx) => (
                <TransportCard
                  key={mode}
                  type={mode}
                  data={modeData[mode]}
                  highlighted={best?.mode === mode}
                  rank={idx + 1}
                />
              ))}
            </div>

            {/* Map */}
            <div>
              <h3 className="text-slate-300 font-semibold text-sm uppercase tracking-wide mb-3">Route Map</h3>
              <MapView
                from={{ lat: routeState.fromLat, lng: routeState.fromLng, name: routeState.fromName }}
                to={{ lat: routeState.toLat, lng: routeState.toLng, name: routeState.toName }}
                busData={data.bus}
                metroData={data.metro}
              />
            </div>

            {/* Summary table */}
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-700">
                <h3 className="text-white font-semibold">Quick comparison</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-700/40">
                    <tr>
                      {['Mode', 'Fare', 'Time', 'Distance', 'Safety', 'Crowd'].map(h => (
                        <th key={h} className="px-4 py-2.5 text-left text-slate-400 font-medium text-xs uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {tableRows.map(({ mode, label, Icon, color }) => {
                      const d = data[mode];
                      return (
                        <tr key={mode} className={`hover:bg-slate-700/30 ${d?.available === false ? 'opacity-40' : ''}`}>
                          <td className="px-4 py-3">
                            <span className={`font-semibold flex items-center gap-1.5 ${color}`}>
                              <Icon className="w-4 h-4" /> {label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-white font-medium">{d?.available === false ? '—' : `₹${d.fare}`}</td>
                          <td className="px-4 py-3 text-slate-300">{d?.available === false ? '—' : `${d.totalTimeMin} min`}</td>
                          <td className="px-4 py-3 text-slate-300">{d?.available === false ? '—' : `${d.routeDistanceKm} km`}</td>
                          <td className="px-4 py-3">
                            {d?.available === false ? <span className="text-slate-600">—</span> : (
                              <span className={d.safety === 'Safe' ? 'text-emerald-400' : d.safety === 'Moderate' ? 'text-yellow-400' : 'text-red-400'}>
                                {d.safety}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-300">{d?.crowdLevel || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-slate-600 text-xs text-center pb-4">
              Fares and times are estimates. Actual values may vary · Data updated {formatTime(data.timestamp)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

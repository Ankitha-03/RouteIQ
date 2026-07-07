import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/Navbar';
import {
  STOPS, ROUTES,
  getStopsForRoute, generateBusInstances, advanceBus,
  interpolatePosition, etaToStopIdx,
  searchStops, searchRoutes, getRoutesForStop, stopIndexInRoute,
} from '../data/bmtcRoutes';

const TICK_MS = 15000;

// ── Shared small components ──────────────────────────────────────────────────

function OccupancyBar({ level }) {
  const n = { Empty: 1, Moderate: 2, Crowded: 3 }[level] ?? 2;
  const col = { Empty: 'bg-emerald-400', Moderate: 'bg-yellow-400', Crowded: 'bg-red-400' }[level] ?? 'bg-yellow-400';
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-end gap-0.5 h-3.5">
        {[1, 2, 3].map(i => (
          <div key={i} className={`w-1.5 rounded-sm ${i <= n ? col : 'bg-slate-600'}`} style={{ height: `${i * 33}%` }} />
        ))}
      </div>
      <span className="text-xs text-slate-400">{level}</span>
    </div>
  );
}

function StatusPill({ eta }) {
  if (eta === null) return <span className="text-xs text-slate-600 italic">Departed</span>;
  if (eta === 0) return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold bg-emerald-500/15 border-emerald-500/40 text-emerald-400">At stop</span>
  );
  if (eta <= 3) return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold bg-amber-500/15 border-amber-500/40 text-amber-400">Arriving {eta} min</span>
  );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-semibold bg-blue-500/15 border-blue-500/40 text-blue-400">~{eta} min</span>
  );
}

function RouteTypeBadge({ type }) {
  const col = type === 'Vajra AC' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
    : type === 'Volvo AC'  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    : 'bg-slate-700 text-slate-400 border-slate-600';
  return <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${col}`}>{type}</span>;
}

// ── Map panel ────────────────────────────────────────────────────────────────

const BUS_COLORS = ['#F97316','#3B82F6','#10B981','#F59E0B','#EC4899','#8B5CF6'];

function busMarkerSVG(color) {
  return `<svg width="26" height="26" viewBox="0 0 26 26" xmlns="http://www.w3.org/2000/svg">
    <rect width="26" height="26" rx="5" fill="${color}" stroke="white" stroke-width="1.8"/>
    <rect x="4" y="7" width="18" height="11" rx="2" fill="white"/>
    <rect x="6" y="9" width="5" height="4" rx="1" fill="${color}"/>
    <rect x="15" y="9" width="5" height="4" rx="1" fill="${color}"/>
    <circle cx="8" cy="19" r="1.8" fill="white"/>
    <circle cx="18" cy="19" r="1.8" fill="white"/>
  </svg>`;
}

function stopPinSVG(color = '#F97316', large = false) {
  const r = large ? 10 : 7;
  return `<svg width="${r * 2 + 4}" height="${r * 2 + 4}" viewBox="0 0 ${r * 2 + 4} ${r * 2 + 4}" xmlns="http://www.w3.org/2000/svg">
    <circle cx="${r + 2}" cy="${r + 2}" r="${r}" fill="${color}" stroke="white" stroke-width="2"/>
    ${large ? `<circle cx="${r + 2}" cy="${r + 2}" r="${r - 4}" fill="white"/>` : ''}
  </svg>`;
}

function TrackerMap({ routes, busPositions, focusStop }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  // Build or rebuild map when the route list changes
  useEffect(() => {
    if (!containerRef.current || routes.length === 0) return;
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

    import('leaflet').then(({ default: L }) => {
      // Compute an initial centre
      const allStops = routes.flatMap(r => getStopsForRoute(r));
      const focusObj = focusStop ? STOPS[focusStop.id] : null;
      const centre = focusObj
        ? [focusObj.lat, focusObj.lng]
        : [allStops[Math.floor(allStops.length / 2)]?.lat ?? 12.97, allStops[Math.floor(allStops.length / 2)]?.lng ?? 77.59];

      const map = L.map(containerRef.current, { zoomControl: false })
        .setView(centre, focusStop ? 14 : 12);
      mapRef.current = map;

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap © CARTO', subdomains: 'abcd', maxZoom: 19
      }).addTo(map);

      // Draw each route's polyline
      routes.forEach((route, ri) => {
        const stops = getStopsForRoute(route);
        if (stops.length < 2) return;
        const color = BUS_COLORS[ri % BUS_COLORS.length];
        const coords = stops.map(s => [s.lat, s.lng]);
        L.polyline(coords, { color, weight: 3, opacity: 0.75 }).addTo(map);

        // Terminal stop markers
        [stops[0], stops[stops.length - 1]].forEach((s, i) => {
          L.circleMarker([s.lat, s.lng], {
            radius: 5, color, fillColor: color, fillOpacity: 1, weight: 2
          }).addTo(map).bindPopup(`<b>${s.name}</b><br/><span style="color:${color}">${route.number}</span>`);
        });
      });

      // Highlighted searched stop
      if (focusStop) {
        const s = STOPS[focusStop.id];
        if (s) {
          L.marker([s.lat, s.lng], {
            icon: L.divIcon({ html: stopPinSVG('#FACC15', true), iconSize: [24, 24], iconAnchor: [12, 12], className: '' })
          }).addTo(map).bindPopup(`<b>${s.name}</b>`).openPopup();
        }
      }

      markersRef.current = [];

      // Fit to all route coords
      const allCoords = routes.flatMap(r => getStopsForRoute(r).map(s => [s.lat, s.lng]));
      if (allCoords.length > 1) map.fitBounds(allCoords, { padding: [28, 28] });
    });

    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } };
  }, [routes.map(r => r.id).join(','), focusStop?.id]);

  // Update bus markers whenever positions tick
  useEffect(() => {
    if (!mapRef.current) return;
    import('leaflet').then(({ default: L }) => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      routes.forEach((route, ri) => {
        const color = BUS_COLORS[ri % BUS_COLORS.length];
        const buses = busPositions[route.id] ?? [];
        buses.forEach(bus => {
          const pos = interpolatePosition(route, bus.currentStopIdx, bus.progress);
          const stops = getStopsForRoute(route);
          const nearStop = stops[bus.currentStopIdx];
          const icon = L.divIcon({
            html: `<div class="bus-marker-animated">${busMarkerSVG(color)}</div>`,
            iconSize: [26, 26], iconAnchor: [13, 13], className: ''
          });
          const marker = L.marker([pos.lat, pos.lng], { icon })
            .addTo(mapRef.current)
            .bindPopup(
              `<b>Bus ${route.number}</b><br/>Near: ${nearStop?.name ?? '—'}<br/>` +
              `Occupancy: ${bus.occupancy}<br/>Direction: towards ${route.to}`
            );
          markersRef.current.push(marker);
        });
      });
    });
  }, [busPositions, routes.map(r => r.id).join(',')]);

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700" style={{ height: '300px' }}>
      <div ref={containerRef} style={{ height: '300px', width: '100%', background: '#1e293b' }} />
    </div>
  );
}

// ── Route result card (bus-number search mode) ───────────────────────────────

function RouteCard({ route, buses, isActive, onClick }) {
  const arriving = buses
    .map(b => {
      const diff = (route.stops.length - 1) - b.currentStopIdx;
      const eta = diff === 0 ? 0 : etaToStopIdx(b, route.stops.length - 1);
      return { bus: b, eta };
    })
    .sort((a, b) => (a.eta ?? 999) - (b.eta ?? 999));

  return (
    <button onClick={onClick} className={`w-full text-left bg-slate-800 rounded-2xl border p-4 transition-all ${
      isActive ? 'border-orange-500/60 ring-1 ring-orange-500/30' : 'border-slate-700 hover:border-slate-600'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="bg-orange-500 text-white text-sm font-bold px-2.5 py-1 rounded-lg min-w-[52px] text-center shrink-0">
            {route.number}
          </div>
          <div>
            <div className="text-white font-semibold text-sm">{route.name}</div>
            <RouteTypeBadge type={route.type} />
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
      </div>

      <div className="space-y-2">
        {arriving.slice(0, 3).map(({ bus, eta }) => (
          <div key={bus.id} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <StatusPill eta={eta} />
            </div>
            <OccupancyBar level={bus.occupancy} />
          </div>
        ))}
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-700 flex items-center gap-1.5 text-xs text-slate-500">
        <MapPin className="w-3 h-3 shrink-0" />
        Towards {route.to}
      </div>
    </button>
  );
}

// ── Stop result card (area/stop-name search mode) ────────────────────────────

function StopCard({ stop, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`w-full text-left bg-slate-800 rounded-2xl border p-3.5 transition-all flex items-center gap-3 ${
      isActive ? 'border-yellow-500/60 ring-1 ring-yellow-500/30' : 'border-slate-700 hover:border-slate-600'
    }`}>
      <div className="w-8 h-8 rounded-full bg-yellow-500/15 border border-yellow-500/30 flex items-center justify-center shrink-0">
        <MapPin className="w-4 h-4 text-yellow-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-white font-semibold text-sm truncate">{stop.name}</div>
        <div className="text-slate-500 text-xs">{getRoutesForStop(stop.id).length} routes pass here</div>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
    </button>
  );
}

// ── Buses-at-stop panel ──────────────────────────────────────────────────────

function BusesAtStop({ stop, busPositions }) {
  const routes = getRoutesForStop(stop.id);
  if (!routes.length) return <p className="text-slate-500 text-sm">No routes found for this stop.</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-1">
        <MapPin className="w-4 h-4 text-yellow-400 shrink-0" />
        <span className="text-white font-bold text-base">{stop.name}</span>
      </div>
      <p className="text-slate-500 text-xs">{routes.length} routes pass through this stop</p>

      {routes.map((route, ri) => {
        const targetIdx = stopIndexInRoute(route, stop.id);
        const buses = (busPositions[route.id] ?? [])
          .map(b => ({ bus: b, eta: etaToStopIdx(b, targetIdx) }))
          .filter(({ eta }) => eta !== null)
          .sort((a, b) => a.eta - b.eta);

        const color = BUS_COLORS[ri % BUS_COLORS.length];

        return (
          <div key={route.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-white text-sm font-bold px-2.5 py-1 rounded-lg shrink-0" style={{ background: color }}>
                {route.number}
              </div>
              <div className="min-w-0">
                <div className="text-white font-semibold text-sm truncate">{route.name}</div>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <RouteTypeBadge type={route.type} />
                  <span className="ml-1 flex items-center gap-1">
                    Stop {targetIdx + 1} of {route.stops.length}
                    <ArrowRight className="w-3 h-3" />
                    {route.to}
                  </span>
                </div>
              </div>
            </div>

            {buses.length === 0 ? (
              <p className="text-slate-600 text-xs">No buses approaching — check back shortly</p>
            ) : (
              <div className="space-y-2">
                {buses.slice(0, 3).map(({ bus, eta }) => (
                  <div key={bus.id} className="flex items-center justify-between py-1 border-b border-slate-700/50 last:border-0">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <StatusPill eta={eta} />
                    </div>
                    <OccupancyBar level={bus.occupancy} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Stop list sidebar (for selected route) ───────────────────────────────────

function RouteStopList({ route }) {
  const stops = getStopsForRoute(route);
  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-slate-700">
        <span className="text-white font-semibold text-sm">Stops ({stops.length})</span>
      </div>
      <div className="max-h-52 overflow-y-auto">
        {stops.map((stop, idx) => {
          const isTerminal = idx === 0 || idx === stops.length - 1;
          return (
            <div key={stop.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-700/40 last:border-0">
              <div className={`w-2 h-2 rounded-full shrink-0 ${isTerminal ? 'bg-orange-400' : 'bg-slate-600'}`} />
              <span className="text-slate-300 text-sm flex-1">{stop.name}</span>
              {isTerminal && (
                <span className="text-[10px] text-orange-400 font-medium ml-auto">
                  {idx === 0 ? 'Origin' : 'Terminal'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function BusTracker() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [busPositions, setBusPositions] = useState({});
  // What the right-hand panel / map is focused on
  const [activeRoute, setActiveRoute] = useState(null);
  const [activeStop, setActiveStop]   = useState(null); // { id, name, lat, lng }

  // Initialise bus instances
  useEffect(() => {
    const initial = {};
    ROUTES.forEach(r => { initial[r.id] = generateBusInstances(r); });
    setBusPositions(initial);
  }, []);

  // Advance all buses every 15 s (wrap to start at terminal)
  useEffect(() => {
    const tick = setInterval(() => {
      setBusPositions(prev => {
        const next = { ...prev };
        ROUTES.forEach(route => {
          next[route.id] = (next[route.id] ?? []).map(b => advanceBus(b, route));
        });
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(tick);
  }, []);

  // ── Search logic ──────────────────────────────────────────────────────────
  const trimmed = query.trim();
  const routeMatches = searchRoutes(trimmed);
  const stopMatches  = trimmed ? searchStops(trimmed) : [];

  // If the query clearly matches a route number (not just a substring of a stop name), favour routes
  const queryLooksLikeRoute = trimmed && ROUTES.some(r => r.number.toLowerCase() === trimmed.toLowerCase());

  // Sections to show
  const showRoutes = routeMatches.length > 0;
  const showStops  = stopMatches.length > 0;
  const showBoth   = showRoutes && showStops && !queryLooksLikeRoute;

  // Determine what the right panel shows
  const panelRoutes = activeStop
    ? getRoutesForStop(activeStop.id)
    : activeRoute
    ? [activeRoute]
    : (routeMatches.length > 0 ? [routeMatches[0]] : ROUTES.slice(0, 3));

  const handleRouteClick = r => { setActiveRoute(r); setActiveStop(null); };
  const handleStopClick  = s => { setActiveStop(s);  setActiveRoute(null); };
  const handleQueryChange = v => { setQuery(v); setActiveRoute(null); setActiveStop(null); };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />

      <div className="max-w-5xl mx-auto w-full px-4 py-6 space-y-5">
        {/* Header */}
        <div>
          <button onClick={() => navigate(-1)} className="text-slate-400 hover:text-white text-sm flex items-center gap-1.5 mb-3">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="text-white font-extrabold text-2xl">Live Bus Tracker</h1>
          <p className="text-slate-400 text-sm mt-0.5">Simulated BMTC positions · refreshes every 15 s</p>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={e => handleQueryChange(e.target.value)}
            placeholder='Search bus number (305-C, KBS-1K) or stop name (Hope Farm, Marathahalli…)'
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/30"
          />
          {query && (
            <button onClick={() => handleQueryChange('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-lg leading-none">×</button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

          {/* ── LEFT: results list ── */}
          <div className="space-y-4">

            {/* Stop matches */}
            {showStops && (
              <div className="space-y-2">
                {showBoth && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Stops matching "{trimmed}"</span>
                  </div>
                )}
                {stopMatches.map(stop => (
                  <StopCard
                    key={stop.id}
                    stop={stop}
                    isActive={activeStop?.id === stop.id}
                    onClick={() => handleStopClick(stop)}
                  />
                ))}
              </div>
            )}

            {/* Route matches */}
            {showRoutes && (
              <div className="space-y-3">
                {showBoth && (
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Routes matching "{trimmed}"</span>
                  </div>
                )}
                {routeMatches.map(route => (
                  <RouteCard
                    key={route.id}
                    route={route}
                    buses={busPositions[route.id] ?? []}
                    isActive={activeRoute?.id === route.id && !activeStop}
                    onClick={() => handleRouteClick(route)}
                  />
                ))}
              </div>
            )}

            {/* Nothing found */}
            {trimmed && !showRoutes && !showStops && (
              <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 text-center">
                <Search className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400">No routes or stops match &quot;{trimmed}&quot;</p>
                <p className="text-slate-600 text-sm mt-1">Try: 305-S · KBS-1K · Hope Farm · Marathahalli · Kadugodi</p>
              </div>
            )}

            {/* Default prompt (empty query) */}
            {!trimmed && (
              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/60 p-5 text-center">
                <Search className="w-7 h-7 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">Type a bus number or stop name to get started</p>
                <div className="flex flex-wrap justify-center gap-2 mt-3">
                  {['305-C','305-S','KBS-1K','331','Hope Farm','Marathahalli'].map(s => (
                    <button key={s} onClick={() => handleQueryChange(s)}
                      className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-2.5 py-1 rounded-full border border-slate-600">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: map + detail panel ── */}
          <div className="space-y-3">
            {/* Map */}
            <TrackerMap
              routes={panelRoutes}
              busPositions={busPositions}
              focusStop={activeStop}
            />

            {/* Detail below map */}
            {activeStop ? (
              <BusesAtStop stop={activeStop} busPositions={busPositions} />
            ) : activeRoute ? (
              <>
                <div className="bg-slate-800 rounded-2xl border border-slate-700 px-4 py-3 flex items-center gap-3">
                  <div className="bg-orange-500 text-white text-sm font-bold px-2.5 py-1 rounded-lg shrink-0">
                    {activeRoute.number}
                  </div>
                  <div className="min-w-0">
                    <div className="text-white font-semibold text-sm truncate">{activeRoute.name}</div>
                    <div className="text-slate-500 text-xs">
                      {(busPositions[activeRoute.id] ?? []).length} buses on route
                    </div>
                  </div>
                </div>
                <RouteStopList route={activeRoute} />
              </>
            ) : (
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 px-4 py-5 text-center">
                <p className="text-slate-500 text-sm">Select a route or stop to see details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/Navbar';
import {
  STOPS, ROUTES,
  getStopsForRoute, generateBusInstances, advanceBus,
  etaToStopIdx,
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

// Dot style for each stop on the Leaflet map
function stopDotHtml(idx, currentIdx, totalStops) {
  const isPassed  = idx < currentIdx;
  const isCurrent = idx === currentIdx;
  const isOrigin  = idx === 0;
  const isFinal   = idx === totalStops - 1;
  if (isCurrent)
    return `<div style="width:12px;height:12px;border-radius:50%;background:white;border:2.5px solid #F97316;box-shadow:0 0 0 3px rgba(249,115,22,0.22);"></div>`;
  if (isFinal)
    return `<div style="width:10px;height:10px;border-radius:50%;background:#EF4444;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`;
  if (isOrigin)
    return `<div style="width:10px;height:10px;border-radius:50%;background:#10B981;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`;
  if (isPassed)
    return `<div style="width:7px;height:7px;border-radius:50%;background:#475569;"></div>`;
  return `<div style="width:7px;height:7px;border-radius:50%;background:white;border:2px solid #94a3b8;"></div>`;
}

// ── OSRM road-geometry loader ─────────────────────────────────────────────

const OSRM_CHUNK   = 10;
const OSRM_TIMEOUT = 5000;

async function fetchRoadGeometry(stops, signal) {
  const all = [];

  for (let i = 0; i < stops.length; i += OSRM_CHUNK - 1) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    const chunk = stops.slice(i, i + OSRM_CHUNK);
    if (chunk.length < 2) break;

    const wpts = chunk.map(s => `${s.lng},${s.lat}`).join(';');
    const url  = `https://router.project-osrm.org/route/v1/driving/${wpts}?overview=full&geometries=geojson`;

    const inner = new AbortController();
    const timer = setTimeout(() => inner.abort(), OSRM_TIMEOUT);
    signal.addEventListener('abort', () => inner.abort(), { once: true });

    try {
      const res  = await fetch(url, { signal: inner.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`OSRM ${res.status}`);
      const data = await res.json();
      const pts  = data.routes?.[0]?.geometry?.coordinates;
      if (!pts?.length) throw new Error('no geometry');
      all.push(...(all.length === 0 ? pts : pts.slice(1)));
    } catch (e) {
      clearTimeout(timer);
      throw e;
    }
  }

  return all;
}

// ── Live route map — OSRM polyline + stop dots, no moving marker ──────────

function TrackerMap({ route, bus, focusStop }) {
  const containerRef   = useRef(null);
  const mapRef         = useRef(null);
  const leafletRef     = useRef(null);
  const stopMarkersRef = useRef([]);
  const greyLineRef    = useRef(null);
  const orangeLineRef  = useRef(null);
  const geomRef        = useRef(null);
  const stopsRef       = useRef([]);

  const [geomStatus, setGeomStatus] = useState('idle');

  // ── Rebuild map when route or focusStop changes ──────────────────────────
  useEffect(() => {
    if (!containerRef.current || !route) return;
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    stopMarkersRef.current = [];
    greyLineRef.current    = null;
    orangeLineRef.current  = null;
    geomRef.current        = null;
    setGeomStatus('idle');

    let mounted = true;
    const abort = new AbortController();

    import('leaflet').then(async ({ default: L }) => {
      if (!mounted) return;
      leafletRef.current = L;

      const stops = getStopsForRoute(route);
      stopsRef.current = stops;
      if (stops.length < 2) return;

      const initIdx  = Math.min(bus?.currentStopIdx ?? 3, stops.length - 2);
      const initStop = stops[initIdx];
      const focusObj = focusStop ? STOPS[focusStop.id] : null;

      const map = L.map(containerRef.current, { zoomControl: false, minZoom: 11, maxZoom: 18 })
        .setView(focusObj ? [focusObj.lat, focusObj.lng] : [initStop.lat, initStop.lng], 14);
      mapRef.current = map;

      L.control.zoom({ position: 'topright' }).addTo(map);
      L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
      }).addTo(map);

      // ── Stop dot markers ──
      stopMarkersRef.current = stops.map((stop, idx) => {
        const isBig = idx === initIdx || idx === 0 || idx === stops.length - 1;
        const sz    = isBig ? 12 : 9;
        return L.marker([stop.lat, stop.lng], {
          icon: L.divIcon({
            html: stopDotHtml(idx, initIdx, stops.length),
            iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2], className: '',
          }),
          zIndexOffset: idx === initIdx ? 900 : 50,
        }).addTo(map).bindTooltip(stop.name, { permanent: false, direction: 'top', offset: [0, -6] });
      });

      // Focused stop — yellow highlight when searching by stop name
      if (focusStop && focusObj) {
        L.marker([focusObj.lat, focusObj.lng], {
          icon: L.divIcon({
            html: `<div style="width:16px;height:16px;border-radius:50%;background:#FACC15;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
            iconSize: [16, 16], iconAnchor: [8, 8], className: '',
          }),
        }).addTo(map).bindPopup(`<b>${focusStop.name}</b>`).openPopup();
      }

      // ── OSRM road geometry — grey (travelled) + orange (remaining) ──
      setGeomStatus('loading');
      try {
        const coords = await fetchRoadGeometry(stops, abort.signal);
        if (!mounted || !mapRef.current) return;

        const step = Math.max(1, Math.floor(coords.length / stops.length));
        geomRef.current = { coords, step };

        const initGeomIdx = Math.min(initIdx * step, coords.length - 1);
        const toLL = ([lon, lat]) => [lat, lon];

        greyLineRef.current = L.polyline(
          coords.slice(0, initGeomIdx + 1).map(toLL),
          { color: '#94A3B8', weight: 4, opacity: 0.4, dashArray: '6,4' }
        ).addTo(map);
        orangeLineRef.current = L.polyline(
          coords.slice(initGeomIdx).map(toLL),
          { color: '#F97316', weight: 5, opacity: 1, lineCap: 'round', lineJoin: 'round' }
        ).addTo(map);

        map.fitBounds(
          greyLineRef.current.getBounds().extend(orangeLineRef.current.getBounds()),
          { padding: [32, 32] }
        );
        setGeomStatus('ready');
      } catch {
        if (!mounted || abort.signal.aborted) return;
        setGeomStatus('error');
      }
    });

    return () => {
      mounted = false;
      abort.abort();
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, [route?.id, focusStop?.id]);

  // ── On 15 s tick: update stop dots and grey/orange split ─────────────────
  useEffect(() => {
    if (!bus || !route || !mapRef.current) return;
    const L       = leafletRef.current;
    const stops   = stopsRef.current;
    const stopIdx = bus.currentStopIdx;
    const geom    = geomRef.current;

    if (L) {
      stopMarkersRef.current.forEach((marker, idx) => {
        if (!marker) return;
        const isBig = idx === stopIdx || idx === 0 || idx === stops.length - 1;
        const sz    = isBig ? 12 : 9;
        marker.setIcon(L.divIcon({
          html: stopDotHtml(idx, stopIdx, stops.length),
          iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2], className: '',
        }));
      });
    }

    if (geom) {
      const geomIdx = Math.min(stopIdx * geom.step, geom.coords.length - 1);
      const toLL = ([lon, lat]) => [lat, lon];
      greyLineRef.current?.setLatLngs(geom.coords.slice(0, geomIdx + 1).map(toLL));
      orangeLineRef.current?.setLatLngs(geom.coords.slice(geomIdx).map(toLL));
    }
  }, [bus?.currentStopIdx]);

  if (!route) return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800/50 flex items-center justify-center" style={{ height: '300px' }}>
      <p className="text-slate-500 text-sm">Select a route to see the live route map</p>
    </div>
  );

  return (
    <>
      <style>{`
        .leaflet-tooltip { background: #1e293b !important; border: 1px solid #334155 !important; color: #e2e8f0 !important; font-size: 11px; padding: 3px 8px; border-radius: 4px; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.4); }
        .leaflet-tooltip::before { border-top-color: #334155 !important; }
      `}</style>
      <div className="rounded-2xl overflow-hidden border border-slate-700 relative">
        <div ref={containerRef} style={{ height: '300px', width: '100%', background: '#e8e8e8' }} />
        {geomStatus === 'loading' && (
          <div className="absolute bottom-0 inset-x-0 h-0.5 bg-orange-400 animate-pulse" />
        )}
        {geomStatus === 'error' && (
          <div className="absolute top-2 inset-x-0 flex justify-center" style={{ zIndex: 1000 }}>
            <span className="bg-slate-900/90 text-slate-400 text-xs px-3 py-1.5 rounded-full border border-slate-600">
              Map route unavailable — showing stop positions only
            </span>
          </div>
        )}
      </div>
    </>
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

// ── Route grouping helpers ───────────────────────────────────────────────────

function routeBase(number) {
  return number.match(/^([A-Za-z]+|\d+)/)?.[1] ?? number;
}

function groupRoutes(routes) {
  const order = [];
  const map   = new Map();
  routes.forEach(r => {
    const base = routeBase(r.number);
    if (!map.has(base)) { map.set(base, []); order.push(base); }
    map.get(base).push(r);
  });
  return order.map(base => ({ base, routes: map.get(base) }));
}

// ── Partial-match suggestions for unknown queries ────────────────────────────

function suggestFromQuery(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const words = q.split(/\s+/);
  const seen  = new Set();
  const out   = [];
  Object.entries(STOPS).forEach(([id, stop]) => {
    const nameLow = stop.name.toLowerCase();
    if (words.some(w => nameLow.includes(w))) {
      if (!seen.has(id)) {
        seen.add(id);
        const routes = getRoutesForStop(id);
        out.push({ id, name: stop.name, routes: routes.map(r => r.number) });
      }
    }
  });
  return out.slice(0, 5);
}

function NoResults({ query }) {
  const suggestions = suggestFromQuery(query);
  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
      <div className="flex items-center gap-2.5 mb-4">
        <Search className="w-5 h-5 text-slate-600 shrink-0" />
        <div>
          <p className="text-slate-300 text-sm font-medium">No results for &quot;{query}&quot;</p>
          <p className="text-slate-500 text-xs mt-0.5">Closest matches from our dataset</p>
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="space-y-0 mb-4 rounded-xl border border-slate-700 overflow-hidden">
          {suggestions.map(s => (
            <div key={s.id} className="flex items-start gap-2.5 px-3 py-2.5 border-b border-slate-700/60 last:border-0 bg-slate-800/50">
              <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-slate-200 text-xs font-medium">{s.name}</span>
                {s.routes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {s.routes.map(n => (
                      <span key={n} className="text-[10px] bg-orange-500/15 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded font-semibold">{n}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-slate-700/40 rounded-xl p-3">
        <p className="text-slate-500 text-[11px] font-semibold uppercase tracking-wide mb-1">Search tips</p>
        <p className="text-slate-500 text-xs leading-relaxed">
          Route numbers: <span className="text-slate-400">305 · KBS-1I · 335-E · 331</span>
          <br />
          Stop names: <span className="text-slate-400">Hope Farm · ITPL · MG Road · Marathahalli</span>
        </p>
      </div>
    </div>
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

// ── Timestamp helper ─────────────────────────────────────────────────────────

function formatTime(date) {
  let h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
}

// ── Stop timeline — Citymapper journey-view style with timestamps ─────────────

function RouteStopList({ route, bus }) {
  const stops      = getStopsForRoute(route);
  const currentIdx = bus?.currentStopIdx ?? 0;
  const currentRef = useRef(null);

  // Scroll current stop into view whenever it changes
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [currentIdx]);

  // 2 min per stop average: start time = now minus (currentIdx × 2 min)
  const AVG_MIN  = 2;
  const startMs  = Date.now() - currentIdx * AVG_MIN * 60000;
  const stopTime = idx => formatTime(new Date(startMs + idx * AVG_MIN * 60000));

  const minsRemaining = Math.max(1, (stops.length - 1 - currentIdx) * AVG_MIN);
  const nextStop = stops[currentIdx + 1];

  return (
    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">

      {/* ── Info bar ── */}
      <div className="px-4 py-3 border-b border-slate-700">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
          <span className="text-orange-400 font-bold text-sm shrink-0">{route.number}</span>
          <span className="text-slate-600 text-xs">·</span>
          <span className="text-slate-400 text-xs truncate">{route.from} → {route.to}</span>
        </div>
        <div className="text-slate-500 text-xs mt-1.5 leading-snug">
          Stop {currentIdx + 1} of {stops.length}
          {nextStop && (
            <> · Next: <span className="text-slate-300">{nextStop.name}</span> in ~2 min</>
          )}
          {' · '}
          <span className="text-slate-300 font-medium">{minsRemaining} min remaining</span>
        </div>
      </div>

      {/* ── Timeline ── */}
      <div className="max-h-80 overflow-y-auto">
        {stops.map((stop, idx) => {
          const isPassed  = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isOrigin  = idx === 0;
          const isFinal   = idx === stops.length - 1;
          const isLast    = idx === stops.length - 1;

          return (
            <div
              key={stop.id}
              ref={isCurrent ? currentRef : null}
              className={`flex items-stretch ${
                isCurrent
                  ? 'bg-orange-500/[0.08] border-l-2 border-orange-500'
                  : 'border-l-2 border-transparent'
              }`}
            >
              {/* Spine */}
              <div className="flex flex-col items-center w-10 shrink-0">
                <div className="flex items-center justify-center w-10 pt-2.5">
                  {isPassed ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" className="shrink-0">
                      <circle cx="7" cy="7" r="6" fill="#1e293b" stroke="#374151" strokeWidth="1.5" />
                      <path d="M4.5 7l2 2 3-3.5" stroke="#6B7280" strokeWidth="1.5" fill="none"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : isCurrent ? (
                    <div className="w-3 h-3 rounded-full bg-orange-500 ring-4 ring-orange-500/20 shrink-0" />
                  ) : isOrigin ? (
                    <div className="w-3 h-3 rounded-full bg-orange-400 shrink-0" />
                  ) : isFinal ? (
                    <div className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full border-2 border-slate-500 bg-slate-900 shrink-0" />
                  )}
                </div>
                {!isLast && (
                  <div className={`w-0.5 flex-1 min-h-[14px] mt-0.5 ${
                    isPassed  ? 'bg-slate-600' :
                    isCurrent ? 'bg-gradient-to-b from-orange-500 to-slate-700' :
                    'bg-slate-700'
                  }`} />
                )}
              </div>

              {/* Row content */}
              <div className={`flex-1 flex items-center justify-between py-2.5 pr-4 min-w-0 ${
                !isLast ? 'border-b border-slate-700/30' : ''
              }`}>
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                  <span className={`text-xs leading-snug truncate ${
                    isCurrent ? 'text-white font-semibold' :
                    isPassed  ? 'text-slate-600' :
                    isFinal   ? 'text-red-400 font-medium' :
                    isOrigin  ? 'text-orange-300 font-medium' :
                    'text-slate-300'
                  }`}>
                    {stop.name}
                  </span>
                  {isCurrent && (
                    <span className="shrink-0 text-[9px] font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded leading-none">
                      NOW
                    </span>
                  )}
                  {isOrigin && !isCurrent && (
                    <span className="shrink-0 text-[9px] text-slate-600 font-medium">Origin</span>
                  )}
                  {isFinal && !isCurrent && (
                    <span className="shrink-0 text-[9px] text-slate-500 font-medium">Final</span>
                  )}
                </div>
                <span className={`text-[11px] font-mono shrink-0 tabular-nums ${
                  isPassed  ? 'text-slate-600' :
                  isCurrent ? 'text-orange-400 font-semibold' :
                  'text-slate-500'
                }`}>
                  {stopTime(idx)}
                </span>
              </div>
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
  const [activeRoute, setActiveRoute] = useState(null);
  const [activeStop, setActiveStop]   = useState(null);

  useEffect(() => {
    const initial = {};
    ROUTES.forEach(r => { initial[r.id] = generateBusInstances(r); });
    setBusPositions(initial);
  }, []);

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

  const queryLooksLikeRoute = trimmed && (() => {
    const qLow  = trimmed.toLowerCase();
    const qNorm = qLow.replace(/[-\s]/g, '');
    return routeMatches.some(r => {
      const numNorm = r.number.toLowerCase().replace(/[-\s]/g, '');
      return r.number.toLowerCase() === qLow || numNorm === qNorm || numNorm.startsWith(qNorm);
    });
  })();

  const showRoutes = routeMatches.length > 0;
  const showStops  = stopMatches.length > 0;
  const showBoth   = showRoutes && showStops && !queryLooksLikeRoute;

  const panelRoute = activeStop
    ? (getRoutesForStop(activeStop.id)[0] ?? null)
    : activeRoute
    ? activeRoute
    : (routeMatches[0] ?? null);
  const panelBus = panelRoute ? (busPositions[panelRoute.id] ?? [])[0] ?? null : null;

  const handleRouteClick  = r => { setActiveRoute(r); setActiveStop(null); };
  const handleStopClick   = s => { setActiveStop(s);  setActiveRoute(null); };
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
            placeholder='Search bus number (305, KBS-1I, 335-E) or stop name (Hope Farm, ITPL…)'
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

            {/* Route matches — grouped by series */}
            {showRoutes && (
              <div className="space-y-3">
                {showBoth && (
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="w-3.5 h-3.5 text-orange-400" />
                    <span className="text-slate-400 text-xs font-semibold uppercase tracking-wide">Routes matching "{trimmed}"</span>
                  </div>
                )}
                {groupRoutes(routeMatches).map(({ base, routes: group }) => (
                  <div key={base} className="space-y-2">
                    {group.length > 1 && (
                      <div className="flex items-center gap-2 px-1">
                        <span className="text-orange-400 font-bold text-xs">{base} series</span>
                        <span className="text-slate-500 text-xs">({group.length} routes)</span>
                      </div>
                    )}
                    {group.map(route => (
                      <RouteCard
                        key={route.id}
                        route={route}
                        buses={busPositions[route.id] ?? []}
                        isActive={activeRoute?.id === route.id && !activeStop}
                        onClick={() => handleRouteClick(route)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}

            {/* Nothing found — smart suggestions */}
            {trimmed && !showRoutes && !showStops && <NoResults query={trimmed} />}

            {/* Default prompt (empty query) */}
            {!trimmed && (
              <div className="bg-slate-800/60 rounded-2xl border border-slate-700/60 p-5 text-center">
                <Search className="w-7 h-7 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">Type a bus number or stop name to get started</p>
                <div className="flex flex-wrap justify-center gap-2 mt-3">
                  {['305','KBS-1I','335-E','319','Hope Farm','ITPL'].map(s => (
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
            <TrackerMap
              route={panelRoute}
              bus={panelBus}
              focusStop={activeStop}
            />

            {activeStop ? (
              <BusesAtStop stop={activeStop} busPositions={busPositions} />
            ) : activeRoute ? (
              <RouteStopList route={activeRoute} bus={panelBus} />
            ) : (
              <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 px-4 py-5 text-center">
                <p className="text-slate-500 text-sm">Select a route or stop to see the timeline</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

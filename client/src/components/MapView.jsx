import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

const ORS_KEY = import.meta.env.VITE_ORS_API_KEY;

// ── SVG marker helpers ──────────────────────────────────────────────────────

function sourceSVG() {
  return `
    <div class="source-marker-wrap">
      <div class="source-pulse-ring"></div>
      <div style="
        width:14px;height:14px;border-radius:50%;
        background:#22C55E;border:2px solid white;
        position:absolute;top:3px;left:3px;
        box-shadow:0 1px 4px rgba(34,197,94,0.4);
      "></div>
    </div>`;
}

function destSVG() {
  return `
    <svg width="26" height="34" viewBox="0 0 26 34" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 0C5.82 0 0 5.82 0 13c0 9.75 13 21 13 21s13-11.25 13-21C26 5.82 20.18 0 13 0z"
            fill="#EF4444" stroke="white" stroke-width="1.5"/>
      <circle cx="13" cy="13" r="5.5" fill="white"/>
    </svg>`;
}

function busStopSVG() {
  return `
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <rect width="18" height="18" rx="4" fill="#F97316"/>
      <rect x="4" y="4" width="10" height="10" rx="2" fill="white"/>
    </svg>`;
}

function metroSVG() {
  return `
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 0L18 9L9 18L0 9Z" fill="#3B82F6" stroke="white" stroke-width="1"/>
      <path d="M9 5L13 9L9 13L5 9Z" fill="white"/>
    </svg>`;
}

function makeIcon(L, html, size, anchor) {
  return L.divIcon({ html, iconSize: size, iconAnchor: anchor, popupAnchor: [0, -size[1]], className: '' });
}

// ── Route helpers ───────────────────────────────────────────────────────────

function bezierCurve(from, to, numPts = 40) {
  const midLat = (from.lat + to.lat) / 2;
  const midLng = (from.lng + to.lng) / 2;
  const dLat = to.lat - from.lat;
  const dLng = to.lng - from.lng;
  const cpLat = midLat - dLng * 0.18;
  const cpLng = midLng + dLat * 0.18;
  const pts = [];
  for (let i = 0; i <= numPts; i++) {
    const t = i / numPts;
    pts.push([
      (1 - t) * (1 - t) * from.lat + 2 * (1 - t) * t * cpLat + t * t * to.lat,
      (1 - t) * (1 - t) * from.lng + 2 * (1 - t) * t * cpLng + t * t * to.lng
    ]);
  }
  return pts;
}

/**
 * Calls the ORS Directions API and returns:
 *   { coords: [[lat,lng],...], distanceKm: number, durationMins: number }
 * or null on failure.
 */
async function fetchORSRoute(from, to) {
  if (!ORS_KEY || ORS_KEY === 'your_openrouteservice_key_here') return null;
  try {
    const url =
      `https://api.openrouteservice.org/v2/directions/driving-car` +
      `?api_key=${ORS_KEY}` +
      `&start=${from.lng},${from.lat}` +
      `&end=${to.lng},${to.lat}`;

    const res = await fetch(url, {
      headers: { Accept: 'application/json, application/geo+json' }
    });

    if (!res.ok) {
      const text = await res.text().catch(() => res.statusText);
      console.warn(`ORS API ${res.status}:`, text);
      return null;
    }

    const json = await res.json();
    const feature = json.features?.[0];
    if (!feature) { console.warn('ORS: no features in response'); return null; }

    const rawCoords = feature.geometry?.coordinates;
    if (!rawCoords?.length) return null;

    // ORS returns [lng, lat]; Leaflet wants [lat, lng]
    const coords = rawCoords.map(([lng, lat]) => [lat, lng]);

    // summary.distance is in metres, summary.duration in seconds
    const summary = feature.properties?.summary;
    const distanceKm = summary ? parseFloat((summary.distance / 1000).toFixed(2)) : null;
    const durationMins = summary ? Math.round(summary.duration / 60) : null;

    return { coords, distanceKm, durationMins };
  } catch (err) {
    console.warn('ORS fetch error:', err);
    return null;
  }
}

function drawRoute(L, map, coords) {
  // Wider shadow underneath for depth
  L.polyline(coords, {
    color: '#4A90D9', weight: 7, opacity: 0.2,
    lineCap: 'round', lineJoin: 'round'
  }).addTo(map);

  // Solid blue route line
  L.polyline(coords, {
    color: '#4A90D9', weight: 4, opacity: 0.85,
    lineCap: 'round', lineJoin: 'round'
  }).addTo(map);
}

// ── Haversine fallback for the pill when ORS is unavailable ────────────────

function haversineKm(from, to) {
  const R = 6371;
  const dLat = (to.lat - from.lat) * Math.PI / 180;
  const dLng = (to.lng - from.lng) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(from.lat * Math.PI / 180) * Math.cos(to.lat * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

// ── Component ───────────────────────────────────────────────────────────────

export default function MapView({ from, to, busData, metroData }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  // Pill data: updated once ORS responds (or immediately with haversine fallback)
  const [pill, setPill] = useState(null); // { distanceKm, durationMins, isReal }

  useEffect(() => {
    if (!from || !to || !containerRef.current) return;

    // Destroy previous map instance
    if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }

    // Show haversine estimate immediately so the pill renders right away
    const straightKm = haversineKm(from, to);
    setPill({
      distanceKm: straightKm,
      durationMins: Math.round(straightKm / 22 * 60), // ~22 km/h urban avg
      isReal: false
    });

    let mounted = true;

    import('leaflet').then(async ({ default: L }) => {
      if (!mounted) return;

      const map = L.map(containerRef.current, { zoomControl: true })
        .setView([(from.lat + to.lat) / 2, (from.lng + to.lng) / 2], 13);
      mapRef.current = map;

      // Dark tile layer
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap © CARTO',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      // ── Markers ──────────────────────────────────────────────────────────

      L.marker([from.lat, from.lng], { icon: makeIcon(L, sourceSVG(), [20, 20], [10, 10]) })
        .addTo(map)
        .bindPopup(`<b>From</b><br/>${from.name || 'Start'}`);

      L.marker([to.lat, to.lng], { icon: makeIcon(L, destSVG(), [26, 34], [13, 34]) })
        .addTo(map)
        .bindPopup(`<b>To</b><br/>${to.name || 'Destination'}`);

      if (busData?.available !== false && busData?.nearestStopLat) {
        L.marker([busData.nearestStopLat, busData.nearestStopLng], {
          icon: makeIcon(L, busStopSVG(), [18, 18], [9, 9])
        }).addTo(map).bindPopup(`<b>Bus Stop</b><br/>${busData.nearestStop}`);
      }

      if (metroData?.available !== false && metroData?.nearestStationLat) {
        L.marker([metroData.nearestStationLat, metroData.nearestStationLng], {
          icon: makeIcon(L, metroSVG(), [18, 18], [9, 9])
        }).addTo(map).bindPopup(`<b>Metro Station</b><br/>${metroData.nearestStation}`);
      }

      // ── Route line: ORS road route → Bezier fallback ─────────────────────

      const ors = await fetchORSRoute(from, to);
      if (!mounted) return; // component unmounted while awaiting

      const routeCoords = ors?.coords ?? bezierCurve(from, to);
      drawRoute(L, map, routeCoords);

      // Update pill with real road data if ORS succeeded
      if (ors?.distanceKm != null) {
        setPill({ distanceKm: ors.distanceKm, durationMins: ors.durationMins, isReal: true });
      }

      // ── Fit bounds to markers (not the full route so markers stay visible) ─
      const pts = [[from.lat, from.lng], [to.lat, to.lng]];
      if (busData?.available !== false && busData?.nearestStopLat) pts.push([busData.nearestStopLat, busData.nearestStopLng]);
      if (metroData?.available !== false && metroData?.nearestStationLat) pts.push([metroData.nearestStationLat, metroData.nearestStationLng]);
      map.fitBounds(pts, { padding: [52, 52] });
    });

    return () => {
      mounted = false;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, [from, to]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-700">
      <div ref={containerRef} style={{ height: '360px', width: '100%', background: '#1e293b' }} />

      {/* Distance + ETA pill — bottom-centre, Swiggy-style */}
      {pill && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-900/95 text-white text-sm font-semibold px-4 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
            <span className="text-[#22C55E]">{pill.distanceKm} km</span>
            <span className="text-slate-500">·</span>
            <span>~{pill.durationMins} mins</span>
            {pill.isReal && (
              <span className="text-[10px] font-normal text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded ml-1">via road</span>
            )}
          </div>
        </div>
      )}

      {/* Legend — top-left */}
      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
        {[
          { color: '#22C55E', label: 'From' },
          { color: '#EF4444', label: 'To' },
          { color: '#F97316', label: 'Bus Stop' },
          { color: '#3B82F6', label: 'Metro' }
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-sm rounded-full px-2.5 py-1 border border-slate-700">
            <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
            <span className="text-xs text-slate-300">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

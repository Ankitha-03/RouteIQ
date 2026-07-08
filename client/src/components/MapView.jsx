import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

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

// ── Haversine fallback for the pill when OSRM is unavailable ────────────────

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

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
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

      // ── Initial fit bounds on markers while OSRM loads ───────────────────
      const pts = [[from.lat, from.lng], [to.lat, to.lng]];
      if (busData?.available !== false && busData?.nearestStopLat) pts.push([busData.nearestStopLat, busData.nearestStopLng]);
      if (metroData?.available !== false && metroData?.nearestStationLat) pts.push([metroData.nearestStationLat, metroData.nearestStationLng]);
      map.fitBounds(pts, { padding: [52, 52] });

      // ── OSRM road-following route ─────────────────────────────────────────
      try {
        const url  = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
        const res  = await fetch(url);
        if (!mounted || !mapRef.current) return;
        const data = await res.json();
        const osrmRoute = data.routes?.[0];
        if (!osrmRoute) return;

        const latLons = osrmRoute.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
        const line = L.polyline(latLons, {
          color: '#3B82F6', weight: 5, opacity: 0.85,
          lineCap: 'round', lineJoin: 'round',
        }).addTo(map);

        map.fitBounds(line.getBounds(), { padding: [50, 50] });

        setPill({
          distanceKm:   parseFloat((osrmRoute.distance / 1000).toFixed(1)),
          durationMins: Math.round(osrmRoute.duration / 60),
          isReal: true,
        });
      } catch {
        // OSRM unavailable — markers remain visible, no route line drawn
      }
    });

    return () => {
      mounted = false;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, [from, to]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-700">
      <div ref={containerRef} style={{ height: '360px', width: '100%', background: '#e8e8e8' }} />

      {/* Distance + ETA pill — bottom-centre, Swiggy-style */}
      {pill && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-900/95 text-white text-sm font-semibold px-4 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
            <span className="text-[#22C55E]">{pill.distanceKm} km</span>
            <span className="text-slate-500">·</span>
            <span>~{pill.durationMins} mins</span>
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

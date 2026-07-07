// BMTC GTFS data — June 2026 verified
// Single source of truth for the Bus Tracker (mirrors server/data/bmtcRoutes.js).
// Each entry here uses one canonical direction per route for simulation purposes.
// The server-side routeFinder handles bidirectional matching independently.

const ROUTE_DEFS = [

  // 305-C: use direction "1" (Bisanahalli → Tin Factory)
  {
    id: '305-C', number: '305-C',
    name: 'Bisanahalli → Tin Factory',
    from: 'Bisanahalli', to: 'Tin Factory',
    type: 'Ordinary',
    frequency: { peak: 15, offPeak: 25 },
    stops: [
      { name: 'Bisanahalli',                   lat: 13.00884, lng: 77.81304 },
      { name: 'Bisanahalli Cross',              lat: 13.00750, lng: 77.80900 },
      { name: 'Mallasandra',                    lat: 13.00820, lng: 77.78410 },
      { name: 'Koraluru',                       lat: 12.99790, lng: 77.78420 },
      { name: 'Soukya Hospital Junction',       lat: 12.98795, lng: 77.78205 },
      { name: 'Thirumalashettyhalli Cross',     lat: 12.98620, lng: 77.78110 },
      { name: 'Channasandra Cross',             lat: 12.98450, lng: 77.77300 },
      { name: 'Channasandra',                   lat: 12.98347, lng: 77.76803 },
      { name: 'MVJ College Channasandra',       lat: 12.98283, lng: 77.76082 },
      { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },
      { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },
      { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },
      { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },
      { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },
      { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },
      { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },
      { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },
      { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },
      { name: 'Garudacharpalya',                lat: 12.99388, lng: 77.70172 },
      { name: 'Ramamurthy Nagar Main Road',     lat: 12.99600, lng: 77.69000 },
      { name: 'KR Pura Railway Station',        lat: 12.99998, lng: 77.67654 },
      { name: 'KR Pura Bus Stand',              lat: 12.99700, lng: 77.67200 },
      { name: 'KR Pura Junction',               lat: 12.99650, lng: 77.66950 },
      { name: 'Tin Factory',                    lat: 12.99698, lng: 77.66937 },
    ],
  },

  // 305-S: direction "1" (Mallasandra → KBS)
  {
    id: '305-S', number: '305-S',
    name: 'Mallasandra → Kempegowda Bus Station',
    from: 'Mallasandra', to: 'Kempegowda Bus Station',
    type: 'Ordinary',
    frequency: { peak: 12, offPeak: 20 },
    stops: [
      { name: 'Mallasandra',                    lat: 13.00810, lng: 77.78412 },
      { name: 'Koraluru',                       lat: 12.99790, lng: 77.78420 },
      { name: 'Soukya Hospital Junction',       lat: 12.98795, lng: 77.78205 },
      { name: 'Thirumalashettyhalli Cross',     lat: 12.98620, lng: 77.78110 },
      { name: 'Channasandra',                   lat: 12.98347, lng: 77.76803 },
      { name: 'MVJ College Channasandra',       lat: 12.98283, lng: 77.76082 },
      { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },
      { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },
      { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },
      { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },
      { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },
      { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },
      { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },
      { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },
      { name: 'Garudacharpalya',                lat: 12.99388, lng: 77.70172 },
      { name: 'KR Pura Railway Station',        lat: 12.99998, lng: 77.67654 },
      { name: 'KR Pura Bus Stand',              lat: 12.99700, lng: 77.67200 },
      { name: 'Tin Factory',                    lat: 12.99645, lng: 77.66857 },
      { name: 'Benniganahalli',                 lat: 12.99406, lng: 77.66320 },
      { name: 'Bayyappanahalli Metro Station',  lat: 12.98967, lng: 77.65404 },
      { name: 'Swamy Vivekananda Metro Station',lat: 12.98507, lng: 77.64340 },
      { name: 'Halasuru',                       lat: 12.97793, lng: 77.62830 },
      { name: 'Richmond Circle',                lat: 12.96580, lng: 77.60433 },
      { name: 'Corporation',                    lat: 12.96820, lng: 77.58936 },
      { name: 'KR Market',                      lat: 12.96437, lng: 77.57736 },
      { name: 'Kempegowda Bus Station',         lat: 12.97751, lng: 77.57141 },
    ],
  },

  // KBS-1K: direction "0" (KBS → Kadugodi)
  {
    id: 'KBS-1K', number: 'KBS-1K',
    name: 'Kempegowda Bus Station → Kadugodi Bus Station',
    from: 'Kempegowda Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary',
    frequency: { peak: 8, offPeak: 15 },
    stops: [
      { name: 'Kempegowda Bus Station',         lat: 12.97751, lng: 77.57141 },
      { name: 'KR Market',                      lat: 12.96437, lng: 77.57736 },
      { name: 'City Market',                    lat: 12.96300, lng: 77.58000 },
      { name: 'Gandhi Nagar',                   lat: 12.96200, lng: 77.58300 },
      { name: 'Corporation',                    lat: 12.96820, lng: 77.58936 },
      { name: 'Cubbon Park',                    lat: 12.97500, lng: 77.59700 },
      { name: 'Richmond Circle',                lat: 12.96580, lng: 77.60433 },
      { name: 'Halasuru',                       lat: 12.97793, lng: 77.62830 },
      { name: 'Ulsoor Road',                    lat: 12.97500, lng: 77.63500 },
      { name: 'Murphy Town',                    lat: 12.97200, lng: 77.63800 },
      { name: 'Indira Nagar 100ft Road',        lat: 12.97100, lng: 77.63900 },
      { name: 'Defence Colony',                 lat: 12.96600, lng: 77.63800 },
      { name: 'Domlur Layout',                  lat: 12.96400, lng: 77.63500 },
      { name: 'Domlur',                         lat: 12.96045, lng: 77.63782 },
      { name: 'HAL Airport Road',               lat: 12.95900, lng: 77.65000 },
      { name: 'HAL Old Airport Road',           lat: 12.95700, lng: 77.65900 },
      { name: 'HAL 2nd Stage',                  lat: 12.95500, lng: 77.66600 },
      { name: 'Sony World Junction',            lat: 12.95200, lng: 77.66900 },
      { name: 'Koramangala',                    lat: 12.93800, lng: 77.64500 },
      { name: 'Outer Ring Road',                lat: 12.94200, lng: 77.67500 },
      { name: 'Kadubeesanahalli',               lat: 12.93600, lng: 77.68500 },
      { name: 'Bellandur',                      lat: 12.93700, lng: 77.69500 },
      { name: 'Marathahalli Bridge',            lat: 12.95690, lng: 77.70215 },
      { name: 'Marathahalli',                   lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Pipeline',          lat: 12.95700, lng: 77.70600 },
      { name: 'SLV Complex Marathahalli',       lat: 12.95800, lng: 77.71000 },
      { name: 'Kundalahalli Gate',              lat: 12.95593, lng: 77.71574 },
      { name: 'Panathur Road',                  lat: 12.96100, lng: 77.72100 },
      { name: 'Panathur Main Road',             lat: 12.97000, lng: 77.72500 },
      { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },
      { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },
      { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },
      { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },
      { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },
      { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },
      { name: 'Kadugodi Bridge',                lat: 12.99439, lng: 77.75775 },
      { name: 'Kadugodi Bus Station',           lat: 12.99563, lng: 77.75855 },
    ],
  },

  // 331: direction "0" (SBS → Kadugodi)
  {
    id: '331', number: '331',
    name: 'Shivajinagara Bus Station → Kadugodi Bus Station',
    from: 'Shivajinagara Bus Station', to: 'Kadugodi Bus Station',
    type: 'Ordinary',
    frequency: { peak: 10, offPeak: 18 },
    stops: [
      { name: 'Shivajinagara Bus Station',      lat: 12.98396, lng: 77.60323 },
      { name: 'Ulsoor Lake',                    lat: 12.97730, lng: 77.61600 },
      { name: 'Murphy Town',                    lat: 12.97650, lng: 77.63200 },
      { name: 'Indira Nagar 100ft Road',        lat: 12.97100, lng: 77.63900 },
      { name: 'Defence Colony',                 lat: 12.96600, lng: 77.63800 },
      { name: 'Domlur Flyover',                 lat: 12.96400, lng: 77.63700 },
      { name: 'Domlur',                         lat: 12.96045, lng: 77.63782 },
      { name: 'HAL Airport Road',               lat: 12.95900, lng: 77.65000 },
      { name: 'HAL Old Airport Road',           lat: 12.95700, lng: 77.65900 },
      { name: 'HAL 2nd Stage',                  lat: 12.95500, lng: 77.66600 },
      { name: 'Sony World Junction',            lat: 12.95200, lng: 77.66900 },
      { name: 'Koramangala 5th Block',          lat: 12.94800, lng: 77.65800 },
      { name: 'Koramangala Water Tank',         lat: 12.93900, lng: 77.65300 },
      { name: 'Sarjapur ORR Junction',          lat: 12.93300, lng: 77.65500 },
      { name: 'Kadubeesanahalli',               lat: 12.93600, lng: 77.67400 },
      { name: 'Bellandur',                      lat: 12.93700, lng: 77.68500 },
      { name: 'Outer Ring Road',                lat: 12.94200, lng: 77.69500 },
      { name: 'Marathahalli Flyover',           lat: 12.95500, lng: 77.70000 },
      { name: 'Marathahalli Bridge',            lat: 12.95690, lng: 77.70215 },
      { name: 'Marathahalli',                   lat: 12.95626, lng: 77.69409 },
      { name: 'Marathahalli Pipeline',          lat: 12.95700, lng: 77.70600 },
      { name: 'Spice Garden',                   lat: 12.95800, lng: 77.71100 },
      { name: 'Kundalahalli Gate',              lat: 12.95593, lng: 77.71574 },
      { name: 'Panathur Road',                  lat: 12.96100, lng: 77.72100 },
      { name: 'Panathur Main Road',             lat: 12.97000, lng: 77.72500 },
      { name: 'Hoodi Junction',                 lat: 12.99050, lng: 77.71000 },
      { name: 'Hoodi',                          lat: 12.99191, lng: 77.71580 },
      { name: 'Hoodi Metro Station',            lat: 12.98863, lng: 77.71150 },
      { name: 'Big Bazar ITPL',                 lat: 12.98823, lng: 77.73197 },
      { name: 'Pattandur Agrahara Gate',        lat: 12.98780, lng: 77.73366 },
      { name: 'ITPL',                           lat: 12.98766, lng: 77.73704 },
      { name: 'GR Tech Park ITPL',              lat: 12.98656, lng: 77.74344 },
      { name: 'BPL',                            lat: 12.98525, lng: 77.74828 },
      { name: 'Hope Farm',                      lat: 12.98430, lng: 77.75148 },
      { name: 'Kadugodi Bridge',                lat: 12.99439, lng: 77.75775 },
      { name: 'Kadugodi Bus Station',           lat: 12.99563, lng: 77.75855 },
    ],
  },

];

// ── Stop dictionary — derived automatically, no manual duplication ─────────────

function nameToKey(name) {
  return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

export const STOPS = {};
ROUTE_DEFS.forEach(r =>
  r.stops.forEach(s => {
    const key = nameToKey(s.name);
    if (!STOPS[key]) STOPS[key] = { name: s.name, lat: s.lat, lng: s.lng };
  })
);

export const ROUTES = ROUTE_DEFS;

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getStopsForRoute(route) {
  return route.stops.map(s => ({ id: nameToKey(s.name), ...s }));
}

export function generateBusInstances(route) {
  const count = 2 + Math.floor(Math.random() * 2);
  const maxIdx = route.stops.length - 2;
  const bucketSize = Math.max(1, Math.floor((maxIdx + 1) / count));
  return Array.from({ length: count }, (_, i) => ({
    id: `${route.id}-bus-${i}`,
    routeId: route.id,
    currentStopIdx: Math.min(i * bucketSize + Math.floor(Math.random() * bucketSize), maxIdx),
    progress: Math.random() * 0.85,
    occupancy: ['Empty', 'Moderate', 'Crowded'][Math.floor(Math.random() * 3)],
  }));
}

export function advanceBus(bus, route) {
  const maxIdx = route.stops.length - 1;
  const newIdx = bus.currentStopIdx >= maxIdx ? 0 : bus.currentStopIdx + 1;
  return { ...bus, currentStopIdx: newIdx, progress: Math.random() * 0.8 };
}

export function interpolatePosition(route, stopIdx, progress) {
  const stops = route.stops;
  const from  = stops[stopIdx];
  const to    = stops[Math.min(stopIdx + 1, stops.length - 1)];
  if (!from) return { lat: 0, lng: 0 };
  if (!to || stopIdx >= stops.length - 1) return { lat: from.lat, lng: from.lng };
  return {
    lat: from.lat + (to.lat - from.lat) * progress,
    lng: from.lng + (to.lng - from.lng) * progress,
  };
}

export function etaToStopIdx(bus, targetStopIdx) {
  const diff = targetStopIdx - bus.currentStopIdx;
  if (diff < 0) return null;
  if (diff === 0) return Math.max(0, Math.round((1 - bus.progress) * 2));
  return Math.max(1, Math.round(diff * 3 - bus.progress * 3));
}

export function searchStops(query) {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return Object.entries(STOPS)
    .filter(([, s]) => s.name.toLowerCase().includes(q))
    .map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => {
      const aStart = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStart = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStart - bStart;
    });
}

export function getRoutesForStop(stopId) {
  const stopName = STOPS[stopId]?.name;
  if (!stopName) return [];
  const nameLower = stopName.toLowerCase();
  return ROUTES.filter(r => r.stops.some(s => s.name.toLowerCase() === nameLower));
}

export function stopIndexInRoute(route, stopId) {
  const stopName = STOPS[stopId]?.name;
  if (!stopName) return -1;
  const nameLower = stopName.toLowerCase();
  return route.stops.findIndex(s => s.name.toLowerCase() === nameLower);
}

export function searchRoutes(query) {
  const q = query.toLowerCase().trim();
  if (!q) return ROUTES;
  return ROUTES.filter(r =>
    r.number.toLowerCase().includes(q) ||
    r.name.toLowerCase().includes(q) ||
    r.from.toLowerCase().includes(q) ||
    r.to.toLowerCase().includes(q) ||
    r.stops.some(s => s.name.toLowerCase().includes(q))
  );
}

const { BMTC_ROUTES: RAW } = require('./gtfsRoutes');

// Normalize GTFS `lon` field → `lng` for routeFinder.js compatibility.
function normStops(stops) {
  return stops.map(s => ({ name: s.name, lat: s.lat, lng: s.lon }));
}

const BMTC_ROUTES = RAW.map(r => ({
  ...r,
  directions: Object.fromEntries(
    Object.entries(r.directions).map(([dir, stops]) => [dir, normStops(stops)])
  ),
}));

module.exports = { BMTC_ROUTES };

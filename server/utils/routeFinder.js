// BMTC route matching engine — GTFS sequence-based, direction-aware
// Exported: findBusOptions(srcLat, srcLng, dstLat, dstLng, hour)

const { BMTC_ROUTES } = require('../data/bmtcRoutes');

const BUS_RADIUS = 2.0;  // km — stop must be within this radius for availability/interchange

// Haversine great-circle distance in km between two lat/lng points.
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateSegmentDistance(stops) {
  let total = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    total += haversine(stops[i].lat, stops[i].lng, stops[i + 1].lat, stops[i + 1].lng);
  }
  return parseFloat(total.toFixed(2));
}

function calculateBMTCFare(distKm) {
  if (distKm <= 2)  return 10;
  if (distKm <= 4)  return 15;
  if (distKm <= 6)  return 20;
  if (distKm <= 8)  return 25;
  if (distKm <= 10) return 30;
  if (distKm <= 12) return 35;
  if (distKm <= 15) return 40;
  if (distKm <= 20) return 50;
  if (distKm <= 25) return 60;
  if (distKm <= 30) return 70;
  return Math.round(70 + (distKm - 30) * 2);
}

function nearestInStops(stops, lat, lng) {
  let best = null, bestDist = Infinity;
  stops.forEach((stop, idx) => {
    const d = haversine(lat, lng, stop.lat, stop.lng);
    if (d < bestDist) { bestDist = d; best = { stop, idx, dist: d }; }
  });
  return best;
}

/**
 * Find direct and interchange bus options for (srcLat,srcLng) → (dstLat,dstLng).
 *
 * Returns { direct[], interchange[], sourceCovered, destCovered }
 *
 * direct[] — shape:
 *   routeId, routeShortName, longName, type,
 *   boardAt, boardLat, boardLng, alightAt, alightLat, alightLng,
 *   walkToStopKm, walkFromStopKm, numStops, distanceKm, timeMin, fare, frequencyMin
 *
 * interchange[] — shape:
 *   leg1: { routeId, routeShortName, boardAt, boardLat, boardLng, alightAt,
 *            walkToStopKm, numStops, distanceKm, timeMin, fare, frequencyMin }
 *   changeAt, changeAtLat, changeAtLng, waitMin,
 *   leg2: { routeId, routeShortName, boardAt, boardLat, boardLng,
 *            alightAt, alightLat, alightLng, walkFromStopKm,
 *            numStops, distanceKm, timeMin, fare, frequencyMin }
 *   totalTimeMin, totalFare, totalDistKm
 */
function findBusOptions(srcLat, srcLng, dstLat, dstLng, hour) {
  const isPeak   = (hour >= 8 && hour < 10) || (hour >= 17 && hour < 20);
  const avgSpeed = 18; // km/h

  // Step 1: Collect routes whose nearest stop to src/dst is within BUS_RADIUS.
  const srcServing = [];
  const dstServing = [];

  for (const route of BMTC_ROUTES) {
    for (const [dir, stops] of Object.entries(route.directions)) {
      const src = nearestInStops(stops, srcLat, srcLng);
      const dst = nearestInStops(stops, dstLat, dstLng);

      if (src.dist <= BUS_RADIUS) {
        srcServing.push({ route, dir, stops, srcIdx: src.idx, srcStop: src.stop, srcDist: src.dist });
      }
      if (dst.dist <= BUS_RADIUS) {
        dstServing.push({ route, dir, stops, dstIdx: dst.idx, dstStop: dst.stop, dstDist: dst.dist });
      }
    }
  }

  // Sort by distance so the closest boarding/alighting stops are considered first.
  srcServing.sort((a, b) => a.srcDist - b.srcDist);
  dstServing.sort((a, b) => a.dstDist - b.dstDist);

  // Step 2: Find DIRECT routes — same route+dir, board before alight.
  const directRaw = [];

  for (const s of srcServing) {
    for (const d of dstServing) {
      if (s.route.id !== d.route.id || s.dir !== d.dir) continue;
      if (s.srcIdx >= d.dstIdx) continue; // must board before alighting

      const segment = s.stops.slice(s.srcIdx, d.dstIdx + 1);
      const distKm  = calculateSegmentDistance(segment);
      const timeMin = Math.max(1, Math.round((distKm / avgSpeed) * 60));
      const fare    = calculateBMTCFare(distKm);
      const freq    = isPeak ? s.route.frequency_peak : s.route.frequency_offpeak;

      directRaw.push({
        routeId:        s.route.id,
        routeShortName: s.route.shortName,
        longName:       s.route.longName,
        type:           s.route.type,
        boardAt:        s.srcStop.name,
        boardLat:       s.srcStop.lat,
        boardLng:       s.srcStop.lng,
        alightAt:       d.dstStop.name,
        alightLat:      d.dstStop.lat,
        alightLng:      d.dstStop.lng,
        walkToStopKm:   parseFloat(s.srcDist.toFixed(2)),
        walkFromStopKm: parseFloat(d.dstDist.toFixed(2)),
        numStops:       segment.length,
        distanceKm:     distKm,
        timeMin,
        fare,
        frequencyMin:   freq,
      });
    }
  }

  // Deduplicate by routeShortName; keep the one with best total effort.
  const directMap = new Map();
  for (const r of directRaw) {
    const score = r.walkToStopKm * 12 + r.timeMin; // walk minutes + ride minutes
    const existing = directMap.get(r.routeShortName);
    if (!existing || score < (existing.walkToStopKm * 12 + existing.timeMin)) {
      directMap.set(r.routeShortName, r);
    }
  }
  const direct = Array.from(directMap.values())
    .sort((a, b) => (a.walkToStopKm * 12 + a.timeMin) - (b.walkToStopKm * 12 + b.timeMin))
    .slice(0, 10);

  // Step 3: Find INTERCHANGE routes using stop-name matching (only when no direct found).
  const interchange = [];

  if (direct.length === 0 && srcServing.length > 0 && dstServing.length > 0) {
    const seen = new Set();

    outer:
    for (const leg1 of srcServing) {
      // Stops reachable on leg1 after the boarding stop (i=0 is the board stop itself).
      const stopsAfterSrc = leg1.stops.slice(leg1.srcIdx);

      for (const leg2 of dstServing) {
        if (interchange.length >= 2) break outer;
        if (leg1.route.id === leg2.route.id) continue; // no same-route interchange
        // Skip if the leg2 alighting stop is the same as the leg1 boarding stop (circular)
        if (leg2.dstStop.name === leg1.srcStop.name) continue;

        const pairKey = `${leg1.route.id}_${leg1.dir}__${leg2.route.id}_${leg2.dir}`;
        if (seen.has(pairKey)) continue;

        // All stops on leg2 up to (and including) the destination.
        const stopsBeforeDst = leg2.stops.slice(0, leg2.dstIdx + 1);
        // Map: stop name → index in leg2 stops array (for quick lookup).
        const leg2StopNames  = new Map(stopsBeforeDst.map((s, i) => [s.name, i]));

        // Walk forward from the boarding stop; find the first common stop name.
        for (let i = 1; i < stopsAfterSrc.length; i++) {
          const stop = stopsAfterSrc[i];
          if (!leg2StopNames.has(stop.name)) continue;

          const leg2BoardIdx = leg2StopNames.get(stop.name);
          if (leg2BoardIdx >= leg2.dstIdx) continue; // interchange must be before destination

          seen.add(pairKey);

          const leg1Seg  = leg1.stops.slice(leg1.srcIdx, leg1.srcIdx + i + 1);
          const leg2Seg  = leg2.stops.slice(leg2BoardIdx, leg2.dstIdx + 1);
          const leg1Dist = calculateSegmentDistance(leg1Seg);
          const leg2Dist = calculateSegmentDistance(leg2Seg);
          const leg1Time = Math.max(1, Math.round((leg1Dist / avgSpeed) * 60));
          const leg2Time = Math.max(1, Math.round((leg2Dist / avgSpeed) * 60));
          const leg1Fare = calculateBMTCFare(leg1Dist);
          const leg2Fare = calculateBMTCFare(leg2Dist);
          const freq1    = isPeak ? leg1.route.frequency_peak  : leg1.route.frequency_offpeak;
          const freq2    = isPeak ? leg2.route.frequency_peak  : leg2.route.frequency_offpeak;

          interchange.push({
            leg1: {
              routeId:        leg1.route.id,
              routeShortName: leg1.route.shortName,
              boardAt:        leg1.srcStop.name,
              boardLat:       leg1.srcStop.lat,
              boardLng:       leg1.srcStop.lng,
              alightAt:       stop.name,
              walkToStopKm:   parseFloat(leg1.srcDist.toFixed(2)),
              numStops:       leg1Seg.length,
              distanceKm:     leg1Dist,
              timeMin:        leg1Time,
              fare:           leg1Fare,
              frequencyMin:   freq1,
            },
            changeAt:    stop.name,
            changeAtLat: stop.lat,
            changeAtLng: stop.lng,
            waitMin:     8,
            leg2: {
              routeId:        leg2.route.id,
              routeShortName: leg2.route.shortName,
              boardAt:        stop.name,
              boardLat:       stop.lat,
              boardLng:       stop.lng,
              alightAt:       leg2.dstStop.name,
              alightLat:      leg2.dstStop.lat,
              alightLng:      leg2.dstStop.lng,
              walkFromStopKm: parseFloat(leg2.dstDist.toFixed(2)),
              numStops:       leg2Seg.length,
              distanceKm:     leg2Dist,
              timeMin:        leg2Time,
              fare:           leg2Fare,
              frequencyMin:   freq2,
            },
            totalTimeMin:  leg1Time + 8 + leg2Time,
            totalFare:     leg1Fare + leg2Fare,
            totalDistKm:   parseFloat((leg1Dist + leg2Dist).toFixed(2)),
          });
          break; // one interchange per route pair
        }
      }
    }
  }

  return {
    direct,
    interchange,
    sourceCovered: srcServing.length > 0,
    destCovered:   dstServing.length > 0,
  };
}

module.exports = { findBusOptions, calculateBMTCFare, calculateSegmentDistance };

// BMTC route matching engine — GTFS sequence-based, direction-aware
// Exported: findRoutes(srcLat, srcLng, dstLat, dstLng, hour)

const { BMTC_ROUTES } = require('../data/bmtcRoutes');

const STOP_RADIUS   = 0.8;  // km — stop must be within this radius to count
const INTERCHANGE_M = 0.15; // km — two stops are "the same" interchange if < 150 m apart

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

// Returns the nearest stop in an array to the given point, plus its distance.
function nearestInStops(stops, lat, lng) {
  let best = null, bestDist = Infinity;
  stops.forEach((stop, idx) => {
    const d = haversine(lat, lng, stop.lat, stop.lng);
    if (d < bestDist) { bestDist = d; best = { stop, idx, dist: d }; }
  });
  return best;
}

/**
 * Find direct routes and the best interchange for (srcLat,srcLng) → (dstLat,dstLng).
 * Returns { direct[], interchange, sourceCovered, destCovered }
 *
 * direct[] shape:
 *   routeId, routeShortName, longName, type,
 *   boardAt, boardLat, boardLng, alightAt, alightLat, alightLng,
 *   walkToStopKm, walkFromStopKm, numStops, distanceKm, timeMin, fare, frequencyMin
 *
 * interchange shape:
 *   leg1: { routeId, routeShortName, boardAt, boardLat, boardLng,
 *            alightAt, alightLat, alightLng, walkToStopKm, numStops, distanceKm, timeMin, fare, frequencyMin }
 *   changeAt, changeAtLat, changeAtLng, waitMin,
 *   leg2: { routeId, routeShortName, boardAt, boardLat, boardLng,
 *            alightAt, alightLat, alightLng, walkFromStopKm, numStops, distanceKm, timeMin, fare, frequencyMin }
 *   totalTimeMin, totalFare, totalDistKm
 */
function findRoutes(srcLat, srcLng, dstLat, dstLng, hour) {
  const peak     = (hour >= 8 && hour < 10) || (hour >= 17 && hour < 20);
  const avgSpeed = 18; // km/h (off-peak), will be used uniformly

  const direct         = [];
  const srcCandidates  = [];
  const dstCandidates  = [];

  for (const route of BMTC_ROUTES) {
    for (const [dir, stops] of Object.entries(route.directions)) {
      const src = nearestInStops(stops, srcLat, srcLng);
      const dst = nearestInStops(stops, dstLat, dstLng);

      const srcInRadius = src.dist <= STOP_RADIUS;
      const dstInRadius = dst.dist <= STOP_RADIUS;

      if (srcInRadius) {
        srcCandidates.push({ route, dir, stops, srcIdx: src.idx, srcStop: src.stop, srcDist: src.dist });
      }
      if (dstInRadius) {
        dstCandidates.push({ route, dir, stops, dstIdx: dst.idx, dstStop: dst.stop, dstDist: dst.dist });
      }

      // Direct: both ends within radius AND source comes before destination
      if (srcInRadius && dstInRadius && src.idx < dst.idx) {
        const segment   = stops.slice(src.idx, dst.idx + 1);
        const distKm    = calculateSegmentDistance(segment);
        const timeMin   = Math.max(1, Math.round((distKm / avgSpeed) * 60));
        const fare      = calculateBMTCFare(distKm);
        const freq      = peak ? route.frequency_peak : route.frequency_offpeak;

        direct.push({
          routeId:        route.id,
          routeShortName: route.shortName,
          longName:       route.longName,
          type:           route.type,
          boardAt:        src.stop.name,
          boardLat:       src.stop.lat,
          boardLng:       src.stop.lng,
          alightAt:       dst.stop.name,
          alightLat:      dst.stop.lat,
          alightLng:      dst.stop.lng,
          walkToStopKm:   parseFloat(src.dist.toFixed(2)),
          walkFromStopKm: parseFloat(dst.dist.toFixed(2)),
          numStops:       segment.length,
          distanceKm:     distKm,
          timeMin,
          fare,
          frequencyMin:   freq,
        });
      }
    }
  }

  // Sort direct by travel time (shortest first)
  direct.sort((a, b) => a.timeMin - b.timeMin);

  // Find best interchange only when there is no direct route
  let interchange = null;
  if (direct.length === 0 && srcCandidates.length > 0 && dstCandidates.length > 0) {
    interchange = findBestInterchange(srcCandidates, dstCandidates, peak, avgSpeed);
  }

  return {
    direct,
    interchange,
    sourceCovered: srcCandidates.length > 0,
    destCovered:   dstCandidates.length > 0,
  };
}

function findBestInterchange(srcCandidates, dstCandidates, peak, avgSpeed) {
  let best = null, bestScore = Infinity;

  for (const src of srcCandidates) {
    for (const dst of dstCandidates) {
      // Don't interchange with the same route+direction (that would be direct)
      if (src.route.id === dst.route.id && src.dir === dst.dir) continue;

      // Scan stops AFTER the source boarding stop on route 1
      for (let i = src.srcIdx + 1; i < src.stops.length; i++) {
        // Scan stops BEFORE the destination alighting stop on route 2
        for (let j = 0; j < dst.dstIdx; j++) {
          const d = haversine(
            src.stops[i].lat, src.stops[i].lng,
            dst.stops[j].lat, dst.stops[j].lng,
          );
          if (d < INTERCHANGE_M) {
            const changeStop = src.stops[i];

            const leg1Stops = src.stops.slice(src.srcIdx, i + 1);
            const leg2Stops = dst.stops.slice(j, dst.dstIdx + 1);
            const leg1Dist  = calculateSegmentDistance(leg1Stops);
            const leg2Dist  = calculateSegmentDistance(leg2Stops);

            // Score: total route distance + source walk + dest walk (lower = better)
            const score = leg1Dist + leg2Dist + src.srcDist + dst.dstDist;
            if (score >= bestScore) continue;
            bestScore = score;

            const leg1Time = Math.max(1, Math.round((leg1Dist / avgSpeed) * 60));
            const leg2Time = Math.max(1, Math.round((leg2Dist / avgSpeed) * 60));
            const leg1Fare = calculateBMTCFare(leg1Dist);
            const leg2Fare = calculateBMTCFare(leg2Dist);
            const freq1    = peak ? src.route.frequency_peak  : src.route.frequency_offpeak;
            const freq2    = peak ? dst.route.frequency_peak  : dst.route.frequency_offpeak;

            best = {
              leg1: {
                routeId:        src.route.id,
                routeShortName: src.route.shortName,
                boardAt:        src.srcStop.name,
                boardLat:       src.srcStop.lat,
                boardLng:       src.srcStop.lng,
                alightAt:       changeStop.name,
                alightLat:      changeStop.lat,
                alightLng:      changeStop.lng,
                walkToStopKm:   parseFloat(src.srcDist.toFixed(2)),
                numStops:       leg1Stops.length,
                distanceKm:     leg1Dist,
                timeMin:        leg1Time,
                fare:           leg1Fare,
                frequencyMin:   freq1,
              },
              changeAt:    changeStop.name,
              changeAtLat: changeStop.lat,
              changeAtLng: changeStop.lng,
              waitMin:     8,
              leg2: {
                routeId:        dst.route.id,
                routeShortName: dst.route.shortName,
                boardAt:        dst.stops[j].name,
                boardLat:       dst.stops[j].lat,
                boardLng:       dst.stops[j].lng,
                alightAt:       dst.dstStop.name,
                alightLat:      dst.dstStop.lat,
                alightLng:      dst.dstStop.lng,
                walkFromStopKm: parseFloat(dst.dstDist.toFixed(2)),
                numStops:       leg2Stops.length,
                distanceKm:     leg2Dist,
                timeMin:        leg2Time,
                fare:           leg2Fare,
                frequencyMin:   freq2,
              },
              totalTimeMin:  leg1Time + 8 + leg2Time,
              totalFare:     leg1Fare + leg2Fare,
              totalDistKm:   parseFloat((leg1Dist + leg2Dist).toFixed(2)),
            };
          }
        }
      }
    }
  }

  return best;
}

module.exports = { findRoutes, calculateBMTCFare, calculateSegmentDistance };

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { findBusOptions } = require('../utils/routeFinder');
const metroStations = require('../data/metroStations.json');

const METRO_MAX_WALK_KM = 3.0;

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

function findNearest(lat, lng, stops) {
  return stops.reduce((nearest, stop) => {
    const dist = haversine(lat, lng, stop.lat, stop.lng);
    return dist < nearest.distanceFromUser ? { ...stop, distanceFromUser: dist } : nearest;
  }, { ...stops[0], distanceFromUser: Infinity });
}

function isPeakHour(hour) {
  return (hour >= 8 && hour < 10) || (hour >= 17 && hour < 20);
}

function getSafetyLevel(hour, mode) {
  if (mode === 'metro') return 'Safe';
  if (mode === 'bus') return (hour >= 21 || hour < 6) ? 'Moderate' : 'Safe';
  if (hour >= 21 || hour < 6) return 'Avoid';
  if (hour >= 19) return 'Moderate';
  return 'Safe';
}

function getCrowdLevel(hour, isPeak) {
  if (isPeak) return 'Crowded';
  if (hour >= 9 && hour < 17) return 'Moderate';
  if (hour >= 22 || hour < 6) return 'Empty';
  return 'Moderate';
}

function getMetroFare(distKm) {
  if (distKm <= 2)  return 10;
  if (distKm <= 4)  return 20;
  if (distKm <= 8)  return 30;
  if (distKm <= 12) return 40;
  if (distKm <= 18) return 50;
  if (distKm <= 24) return 60;
  return 70;
}

function getNightWalkWarning(hour, walkKm) {
  if ((hour >= 21 || hour < 6) && walkKm > 1) return 'Long walk at night';
  return null;
}

router.post('/compare', authMiddleware, (req, res) => {
  const { fromLat, fromLng, toLat, toLng, time } = req.body;

  if (fromLat == null || fromLng == null || toLat == null || toLng == null) {
    return res.status(400).json({ message: 'fromLat, fromLng, toLat, toLng are required' });
  }

  const fLat = parseFloat(fromLat);
  const fLng = parseFloat(fromLng);
  const tLat = parseFloat(toLat);
  const tLng = parseFloat(toLng);

  const currentTime = time ? new Date(time) : new Date();
  const hour    = currentTime.getHours();
  const isPeak  = isPeakHour(hour);
  const walkingSpeed = 5; // km/h

  const straightDist = haversine(fLat, fLng, tLat, tLng);

  // ── BUS (GTFS direction-aware matching via routeFinder) ──────────────────────

  const { direct, interchange, sourceCovered, destCovered } = findBusOptions(fLat, fLng, tLat, tLng, hour);

  const busAvailable  = sourceCovered && destCovered;
  const hasBusRoute   = direct.length > 0 || interchange.length > 0;
  const noBusRoute    = busAvailable && !hasBusRoute;

  let busRouteDist = 0, busTravelTime = 0, busTotalTime = 0, busFare = 0;
  let busDirectRoutes = [], busInterchange = null;
  let busWalkFrom = 0, busWalkFrom2 = 0, busWalkTime = 0, busNextETA = 0, busNightWarning = null;
  let boardAt = null, alightAt = null, busFrequency = null;
  let noRouteMessage = null;

  if (busAvailable && hasBusRoute) {
    busNextETA = Math.floor(Math.random() * 13) + 3;

    if (direct.length > 0) {
      const best       = direct[0];
      busWalkFrom      = best.walkToStopKm;
      busWalkFrom2     = best.walkFromStopKm;
      busWalkTime      = Math.round((busWalkFrom / walkingSpeed) * 60);
      busRouteDist     = best.distanceKm;
      busTravelTime    = best.timeMin;
      busTotalTime     = busWalkTime + busNextETA + busTravelTime;
      busFare          = best.fare;
      busDirectRoutes  = direct.map(d => d.routeShortName);
      boardAt          = best.boardAt;
      alightAt         = best.alightAt;
      busNightWarning  = getNightWalkWarning(hour, busWalkFrom);
      // Combined frequency: buses on the same corridor add their frequencies
      const busesPerHour = direct.reduce((sum, d) => sum + (60 / d.frequencyMin), 0);
      busFrequency     = Math.max(1, Math.round(60 / busesPerHour));
    } else {
      const ic         = interchange[0];
      busWalkFrom      = ic.leg1.walkToStopKm;
      busWalkFrom2     = ic.leg2.walkFromStopKm;
      busWalkTime      = Math.round((busWalkFrom / walkingSpeed) * 60);
      busRouteDist     = ic.totalDistKm;
      busTravelTime    = ic.leg1.timeMin + ic.leg2.timeMin;
      busTotalTime     = busWalkTime + busNextETA + ic.leg1.timeMin + ic.waitMin + ic.leg2.timeMin;
      busFare          = ic.totalFare;
      boardAt          = ic.leg1.boardAt;
      alightAt         = ic.leg2.alightAt;
      busFrequency     = ic.leg1.frequencyMin;
      busNightWarning  = getNightWalkWarning(hour, busWalkFrom);

      busInterchange = {
        required:      true,
        changeAt:      ic.changeAt,
        waitMin:       ic.waitMin,
        leg1Routes:    [ic.leg1.routeShortName],
        leg2Routes:    [ic.leg2.routeShortName],
        leg1Board:     ic.leg1.boardAt,
        leg2Alight:    ic.leg2.alightAt,
        leg1TimeMin:   ic.leg1.timeMin,
        leg2TimeMin:   ic.leg2.timeMin,
        leg1Fare:      ic.leg1.fare,
        leg2Fare:      ic.leg2.fare,
        fareBreakdown: `₹${ic.leg1.fare} + ₹${ic.leg2.fare}`,
        leg2WalkKm:    ic.leg2.walkFromStopKm,
      };
    }
  } else if (noBusRoute) {
    noRouteMessage = 'No route connects your stops. Try auto or check BMTC app.';
  }

  // ── AUTO ─────────────────────────────────────────────────────────────────────

  const autoRouteDist  = straightDist * 1.2;
  const autoSpeed      = isPeak ? 25 * 0.7 : 25;
  const autoTime       = Math.round((autoRouteDist / autoSpeed) * 60);
  const autoBaseFare   = Math.round(25 + 12 * autoRouteDist);
  const autoFare       = isPeak ? Math.round(autoBaseFare * 1.3) : autoBaseFare;
  const autoSafety     = getSafetyLevel(hour, 'auto');
  const autoSafetyNote = autoSafety === 'Avoid' ? 'Late night — exercise caution' : null;

  // ── METRO (operational stations only) ────────────────────────────────────────

  const operationalStations = metroStations.filter(s => s.isOperational);
  const nearestMetroFrom    = findNearest(fLat, fLng, operationalStations);
  const nearestMetroTo      = findNearest(tLat, tLng, operationalStations);
  const metroWalkFrom       = nearestMetroFrom.distanceFromUser;
  const metroAvailable      = metroWalkFrom <= METRO_MAX_WALK_KM &&
                              nearestMetroTo.distanceFromUser <= METRO_MAX_WALK_KM;

  const metroRouteDist  = straightDist * 1.1;
  const metroWalkTime   = Math.round((metroWalkFrom / walkingSpeed) * 60);
  const metroTravelTime = Math.round((metroRouteDist / 35) * 60);
  const metroTotalTime  = metroWalkTime + metroTravelTime;

  res.json({
    timestamp:              new Date().toISOString(),
    straightLineDistanceKm: parseFloat(straightDist.toFixed(2)),
    isPeakHour:             isPeak,
    hour,
    bus: {
      available:          busAvailable,
      noBusRoute,
      noRouteMessage,
      nearestStop:        boardAt,
      boardAt,
      alightAt,
      walkingDistanceKm:  parseFloat(busWalkFrom.toFixed(2)),
      walkFromStopKm:     parseFloat(busWalkFrom2.toFixed(2)),
      walkingTimeMin:     busWalkTime,
      routeDistanceKm:    parseFloat(busRouteDist.toFixed(2)),
      travelTimeMin:      busTravelTime,
      totalTimeMin:       busTotalTime,
      nextETAMin:         busNextETA,
      fare:               busFare,
      frequencyMin:       busFrequency,
      crowdLevel:         getCrowdLevel(hour, isPeak),
      safety:             getSafetyLevel(hour, 'bus'),
      nightWalkWarning:   busNightWarning,
      directRoutes:       busDirectRoutes,
      interchange:        busInterchange,
      routes: busDirectRoutes.length > 0
        ? busDirectRoutes
        : busInterchange
          ? [busInterchange.leg1Routes[0], busInterchange.leg2Routes[0]]
          : [],
    },
    auto: {
      available:        true,
      routeDistanceKm:  parseFloat(autoRouteDist.toFixed(2)),
      totalTimeMin:     autoTime,
      fare:             autoFare,
      surge:            isPeak,
      surgeMultiplier:  isPeak ? 1.3 : 1.0,
      safety:           autoSafety,
      safetyNote:       autoSafetyNote,
      crowdLevel:       null,
    },
    metro: {
      available:          metroAvailable,
      nearestStation:     nearestMetroFrom.name,
      nearestStationLat:  nearestMetroFrom.lat,
      nearestStationLng:  nearestMetroFrom.lng,
      line:               nearestMetroFrom.line,
      walkingDistanceKm:  parseFloat(metroWalkFrom.toFixed(2)),
      walkingTimeMin:     metroWalkTime,
      routeDistanceKm:    parseFloat(metroRouteDist.toFixed(2)),
      travelTimeMin:      metroTravelTime,
      totalTimeMin:       metroTotalTime,
      fare:               getMetroFare(metroRouteDist),
      crowdLevel:         getCrowdLevel(hour, isPeak),
      safety:             'Safe',
      nightWalkWarning:   getNightWalkWarning(hour, metroWalkFrom),
    },
  });
});

module.exports = router;

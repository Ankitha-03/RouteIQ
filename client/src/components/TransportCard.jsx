import { Bus, Car, Train, AlertTriangle, Ban, ArrowLeftRight, Clock } from 'lucide-react';
import SafetyBadge from './SafetyBadge';
import CrowdLevel from './CrowdLevel';

const MODE = {
  bus: {
    Icon: Bus,
    label: 'Bus',
    color: 'orange',
    border: 'border-orange-500/40',
    badge: 'bg-orange-500/10 text-orange-400',
    highlight: 'ring-2 ring-orange-500/60',
    iconColor: 'text-orange-400'
  },
  auto: {
    Icon: Car,
    label: 'Auto / Cab',
    color: 'yellow',
    border: 'border-yellow-500/40',
    badge: 'bg-yellow-500/10 text-yellow-400',
    highlight: 'ring-2 ring-yellow-500/60',
    iconColor: 'text-yellow-400'
  },
  metro: {
    Icon: Train,
    label: 'Metro',
    color: 'blue',
    border: 'border-blue-500/40',
    badge: 'bg-blue-500/10 text-blue-400',
    highlight: 'ring-2 ring-blue-500/60',
    iconColor: 'text-blue-400'
  }
};

const UNAVAILABLE_LABEL = {
  bus: 'Bus not available near this location',
  metro: 'Metro not available near this location',
  auto: null
};

function Stat({ label, value, sub }) {
  return (
    <div>
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
      <div className="text-white font-bold text-lg leading-tight">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export default function TransportCard({ type, data, highlighted, rank }) {
  const cfg = MODE[type];
  if (!data) return null;

  // Unavailable state
  if (data.available === false) {
    const { Icon } = cfg;
    return (
      <div className="relative bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3 opacity-60">
        <div className="flex items-center gap-3">
          <Icon className={`w-7 h-7 text-slate-600`} />
          <div>
            <div className="text-slate-500 font-bold text-base">{cfg.label}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Ban className="w-4 h-4 text-slate-600 shrink-0" />
          {UNAVAILABLE_LABEL[type] ?? 'Not available near this location'}
        </div>
      </div>
    );
  }

  // Stops found but no GTFS route connects them
  if (type === 'bus' && data.noBusRoute) {
    const { Icon } = cfg;
    return (
      <div className="relative bg-slate-800/50 rounded-2xl border border-slate-700/50 p-5 flex flex-col gap-3 opacity-70">
        <div className="flex items-center gap-3">
          <Icon className="w-7 h-7 text-slate-600" />
          <div className="text-slate-500 font-bold text-base">Bus</div>
        </div>
        <div className="flex items-start gap-2 text-slate-400 text-sm">
          <AlertTriangle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>{data.noRouteMessage}</span>
        </div>
      </div>
    );
  }

  const { Icon } = cfg;

  return (
    <div className={`relative bg-slate-800 rounded-2xl border ${cfg.border} ${highlighted ? cfg.highlight : ''} p-5 flex flex-col gap-4`}>
      {rank === 1 && (
        <div className="absolute -top-2.5 left-4 bg-slate-700 border border-slate-600 text-slate-300 text-xs px-2 py-0.5 rounded-full font-medium">
          #1
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`w-7 h-7 ${cfg.iconColor}`} />
          <div>
            <div className="flex items-center gap-2">
              <div className="text-white font-bold text-base">{cfg.label}</div>
              {type === 'bus' && data.interchange?.required && (
                <div className="flex items-center gap-1 text-xs bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded-full font-medium">
                  <ArrowLeftRight className="w-3 h-3" />
                  1 interchange · {data.interchange.changeAt}
                </div>
              )}
            </div>
            {type === 'bus' && data.boardAt && (
              <div className="text-xs text-slate-500 max-w-[200px] truncate">
                {data.directRoutes?.length > 1
                  ? `${data.directRoutes.length} buses · Board at ${data.boardAt}`
                  : `Board at ${data.boardAt}`}
              </div>
            )}
            {type === 'metro' && data.nearestStation && (
              <div className="text-xs text-slate-500 max-w-[160px] truncate">{data.nearestStation}</div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold text-white">₹{data.fare}</div>
          {type === 'auto' && data.surge && (
            <div className="text-xs text-yellow-400 font-medium">Surge x1.3</div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Stat
          label="Total Time"
          value={`${data.totalTimeMin} min`}
          sub={
            type === 'bus'
              ? `${data.walkingTimeMin}m walk + ${data.nextETAMin}m wait + ${data.travelTimeMin}m ride`
              : type === 'metro'
              ? `${data.walkingTimeMin}m walk + ${data.travelTimeMin}m ride`
              : null
          }
        />
        <Stat label="Distance" value={`${data.routeDistanceKm} km`} sub="via route" />
        {(type === 'bus' || type === 'metro') && (
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Crowd</div>
            <CrowdLevel level={data.crowdLevel} />
          </div>
        )}
        <div>
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Safety</div>
          <SafetyBadge level={data.safety} />
        </div>
      </div>

      {/* Extra info */}
      {type === 'bus' && (
        <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-700">
          <div className="text-xs text-slate-400">
            <span className="text-slate-500">Walk to stop:</span> {data.walkingDistanceKm} km
          </div>
          <div className="text-xs text-slate-400">
            <span className="text-slate-500">Next bus:</span>{' '}
            <span className="text-emerald-400 font-medium">{data.nextETAMin} min</span>
          </div>
          {data.nightWalkWarning && (
            <div className="flex items-center gap-1 text-xs text-amber-400 w-full">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              {data.nightWalkWarning}
            </div>
          )}
          {data.interchange?.required ? (
            <div className="w-full flex flex-col gap-1.5 pt-1 border-t border-slate-700/60 mt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-300">
                <span className="bg-slate-700 px-1.5 py-0.5 rounded font-medium shrink-0">
                  {data.interchange.leg1Routes[0] ?? '—'}
                </span>
                <span>
                  Board at <span className="font-medium">{data.interchange.leg1Board ?? data.boardAt}</span>
                  {data.walkingDistanceKm > 0.05 && (
                    <span className="text-slate-500"> · ~{Math.round(data.walkingDistanceKm * 12)}m walk</span>
                  )}
                </span>
                <span className="text-slate-500">(~{data.interchange.leg1TimeMin} min)</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500 pl-1">
                <Clock className="w-3 h-3 shrink-0" />
                <span>
                  Change at <span className="text-slate-400 font-medium">{data.interchange.changeAt}</span>
                  <span className="ml-1">· ~{data.interchange.waitMin} min wait</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-300">
                <span className="bg-slate-700 px-1.5 py-0.5 rounded font-medium shrink-0">
                  {data.interchange.leg2Routes[0] ?? '—'}
                </span>
                <span>
                  Alight at <span className="font-medium">{data.interchange.leg2Alight ?? 'Destination'}</span>
                  {data.interchange.leg2WalkKm > 0.05 && (
                    <span className="text-slate-500"> · ~{Math.round(data.interchange.leg2WalkKm * 12)}m walk</span>
                  )}
                </span>
                <span className="text-slate-500">(~{data.interchange.leg2TimeMin} min)</span>
              </div>
              {data.interchange.fareBreakdown && (
                <div className="text-xs text-slate-500 pt-0.5">
                  Fare: <span className="text-slate-400">{data.interchange.fareBreakdown} = ₹{data.fare}</span>
                </div>
              )}
            </div>
          ) : data.directRoutes?.length > 0 ? (
            <div className="w-full flex flex-col gap-1 pt-1 border-t border-slate-700/60 mt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                {data.directRoutes.slice(0, 3).map(r => (
                  <span key={r} className="bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded font-medium">{r}</span>
                ))}
                {data.directRoutes.length > 3 && (
                  <span className="text-slate-500 font-medium">+{data.directRoutes.length - 3} more</span>
                )}
                <span className="text-slate-400">
                  Board at <span className="text-slate-300">{data.boardAt}</span>
                  {data.walkingDistanceKm > 0.05 && (
                    <span className="text-slate-500"> · ~{Math.round(data.walkingDistanceKm * 12)}m walk</span>
                  )}
                </span>
              </div>
              {data.alightAt && (
                <div className="text-xs text-slate-400">
                  Alight at <span className="text-slate-300">{data.alightAt}</span>
                  {data.walkFromStopKm > 0.05 && (
                    <span className="text-slate-500"> · ~{Math.round(data.walkFromStopKm * 12)}m walk</span>
                  )}
                </div>
              )}
              {data.frequencyMin && (
                <div className="text-xs text-slate-400">
                  {data.directRoutes.length > 1
                    ? <><span className="text-slate-500">Any of {data.directRoutes.length} buses</span>{' · '}<span className="text-emerald-400 font-medium">Every ~{data.frequencyMin} min</span></>
                    : <><span className="text-slate-500">Every</span>{' '}<span className="text-emerald-400 font-medium">~{data.frequencyMin} min</span></>
                  }
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {type === 'metro' && (
        <div className="flex flex-wrap gap-3 pt-1 border-t border-slate-700">
          <div className="text-xs text-slate-400">
            <span className="text-slate-500">Walk to station:</span> {data.walkingDistanceKm} km
          </div>
          <div className="text-xs text-slate-400">
            <span className="text-slate-500">Line:</span> {data.line}
          </div>
          {data.nightWalkWarning && (
            <div className="flex items-center gap-1 text-xs text-amber-400 w-full">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              {data.nightWalkWarning}
            </div>
          )}
        </div>
      )}

      {type === 'auto' && (
        <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-700">
          <div className="text-xs text-slate-400">
            <span className="text-slate-500">Base fare:</span> ₹25 + ₹12/km
          </div>
          {data.surge && (
            <div className="text-xs text-yellow-400 font-medium">Peak hours — surge active</div>
          )}
          {data.safetyNote && (
            <div className="flex items-center gap-1 text-xs text-amber-400 w-full">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              {data.safetyNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

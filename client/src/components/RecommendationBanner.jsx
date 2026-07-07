import { Bus, Car, Train, Star } from 'lucide-react';

const MODE_CONFIG = {
  bus: {
    Icon: Bus,
    label: 'Bus',
    gradient: 'from-orange-600/20 to-orange-500/5',
    border: 'border-orange-500/40',
    badge: 'bg-orange-500',
    iconColor: 'text-orange-400'
  },
  auto: {
    Icon: Car,
    label: 'Auto',
    gradient: 'from-yellow-600/20 to-yellow-500/5',
    border: 'border-yellow-500/40',
    badge: 'bg-yellow-500',
    iconColor: 'text-yellow-400'
  },
  metro: {
    Icon: Train,
    label: 'Metro',
    gradient: 'from-blue-600/20 to-blue-500/5',
    border: 'border-blue-500/40',
    badge: 'bg-blue-500',
    iconColor: 'text-blue-400'
  }
};

export default function RecommendationBanner({ best, inAHurry }) {
  if (!best) return null;
  const cfg = MODE_CONFIG[best.mode];
  if (!cfg) return null;
  const { Icon } = cfg;

  return (
    <div className={`bg-gradient-to-r ${cfg.gradient} border ${cfg.border} rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3`}>
      <div className={`${cfg.badge} text-white text-xs font-bold px-2.5 py-1 rounded-full self-start shrink-0 flex items-center gap-1`}>
        <Star className="w-3 h-3" />
        BEST OPTION
      </div>
      <div className="flex items-center gap-3 flex-1">
        <Icon className={`w-8 h-8 shrink-0 ${cfg.iconColor}`} />
        <div>
          <div className="text-white font-bold text-lg leading-tight">{cfg.label} recommended</div>
          <div className="text-slate-300 text-sm mt-0.5">{best.reason}</div>
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-white font-bold text-xl">₹{best.fare}</div>
        <div className="text-slate-400 text-sm">{best.time} min</div>
      </div>
    </div>
  );
}

const CONFIG = {
  Empty:    { label: 'Empty',    color: 'text-emerald-400', bars: 1 },
  Moderate: { label: 'Moderate', color: 'text-yellow-400',  bars: 2 },
  Crowded:  { label: 'Crowded',  color: 'text-red-400',     bars: 3 }
};

export default function CrowdLevel({ level }) {
  const cfg = CONFIG[level] || CONFIG.Moderate;
  return (
    <div className={`flex items-center gap-1.5 ${cfg.color}`}>
      <div className="flex items-end gap-0.5 h-4">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className={`w-1.5 rounded-sm ${i <= cfg.bars ? 'opacity-100' : 'opacity-20'}`}
            style={{ height: `${i * 33}%`, backgroundColor: 'currentColor' }}
          />
        ))}
      </div>
      <span className="text-xs font-medium">{cfg.label}</span>
    </div>
  );
}

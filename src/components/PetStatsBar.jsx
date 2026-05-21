import React from 'react';

const BARS = [
  { key: 'hunger', label: '饱食度', color: 'var(--pet-accent-hunger, #fbbf24)' },
  { key: 'mood', label: '心情', color: 'var(--pet-accent-mood, #f472b6)' },
  { key: 'energy', label: '精力', color: 'var(--pet-accent-energy, #38bdf8)' },
];

function PetStatsBar({ stats }) {
  return (
    <div
      className="
        absolute -top-15 left-1/2 -translate-x-1/2
        w-50 px-2.5 py-2
        rounded-xl
        pet-surface-strong backdrop-blur-md
        pet-shadow
        pointer-events-none
        animate-menu-appear
      "
      style={{ border: '1px solid var(--pet-border)' }}
    >
      {BARS.map(({ key, label, color }) => {
        const value = Math.round(stats[key]);
        return (
          <div key={key} className="flex items-center gap-1.5 my-0.5">
            <span className="text-[10px] pet-text-muted w-10">{label}</span>
            <div className="flex-1 h-1.5 rounded-full pet-track-bg overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${value}%`, backgroundColor: color }}
              />
            </div>
            <span className="text-[10px] pet-text-muted tabular-nums w-6 text-right">
              {value}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default PetStatsBar;

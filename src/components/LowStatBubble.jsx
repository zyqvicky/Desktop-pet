import React from 'react';

const SIGNALS = [
  { key: 'hunger', threshold: 15, emoji: '🍖', label: '饿' },
  { key: 'mood', threshold: 15, emoji: '☁️', label: '难过' },
  { key: 'energy', threshold: 15, emoji: '💤', label: '困' },
];

function LowStatBubble({ stats }) {
  const active = SIGNALS.filter((s) => stats[s.key] < s.threshold);
  if (!active.length) return null;

  return (
    <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex gap-1 pointer-events-none">
      {active.map((s) => (
        <span
          key={s.key}
          title={s.label}
          className="
            inline-block text-xl
            drop-shadow-sm
            animate-bounce
          "
          style={{ animationDuration: '1.6s', animationIterationCount: 'infinite' }}
        >
          {s.emoji}
        </span>
      ))}
    </div>
  );
}

export default LowStatBubble;

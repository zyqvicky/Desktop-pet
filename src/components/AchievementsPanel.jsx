import React from 'react';

function AchievementsPanel({ achievements, unlockedCount, totalCount, onClose }) {
  return (
    <div
      data-pet-interactive
      className="
        fixed inset-0 z-10002
        flex items-center justify-center
        bg-black/40 backdrop-blur-sm
        animate-menu-appear
      "
      onClick={onClose}
    >
      <div
        className="
          w-105 max-w-[92vw] max-h-[80vh]
          rounded-2xl
          pet-surface-strong backdrop-blur-md
          pet-shadow
          flex flex-col
          overflow-hidden
        "
        style={{ border: '1px solid var(--pet-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-3 border-b pet-border-color flex items-center justify-between">
          <div>
            <div className="text-xs pet-text-faint tracking-wider uppercase">🏆 成就</div>
            <div className="text-base font-semibold pet-text mt-0.5">
              {unlockedCount} / {totalCount} 已解锁
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭"
            className="
              w-7 h-7 flex items-center justify-center
              rounded-full
              pet-text-faint hover:pet-text
              hover:pet-surface-hover
              text-sm leading-none
              transition-colors duration-150
              cursor-pointer
            "
          >
            ✕
          </button>
        </div>

        <ul className="list-none m-0 p-2 overflow-y-auto">
          {achievements.map((a) => (
            <li
              key={a.id}
              className={`
                flex items-center gap-3
                px-3 py-2.5 mx-0.5 my-0.5
                rounded-lg
                ${a.unlocked ? '' : 'opacity-50'}
              `}
            >
              <span className="text-2xl w-9 text-center shrink-0">
                {a.unlocked ? a.icon : '🔒'}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium pet-text">{a.title}</div>
                <div className="text-xs pet-text-muted mt-0.5">{a.desc}</div>
                {a.target > 1 && (
                  <div className="mt-1 flex items-center gap-2">
                    <div className="flex-1 h-1 rounded-full pet-track-bg overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${(a.progress / a.target) * 100}%`,
                          backgroundColor: a.unlocked
                            ? 'var(--pet-accent-mood)'
                            : 'var(--pet-text-muted)',
                        }}
                      />
                    </div>
                    <span className="text-[10px] pet-text-faint tabular-nums">
                      {a.progress}/{a.target}
                    </span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default AchievementsPanel;

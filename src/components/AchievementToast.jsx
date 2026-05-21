import React, { useEffect } from 'react';

function AchievementToast({ achievement, onDismiss }) {
  useEffect(() => {
    const id = setTimeout(() => onDismiss(achievement.id), 4500);
    return () => clearTimeout(id);
  }, [achievement.id, onDismiss]);

  return (
    <div
      data-pet-interactive
      onClick={() => onDismiss(achievement.id)}
      className="
        pet-surface-strong pet-shadow
        rounded-xl
        px-4 py-3
        flex items-center gap-3
        animate-menu-appear
        cursor-pointer
        min-w-56 max-w-72
      "
      style={{ border: '1px solid var(--pet-border)' }}
    >
      <span className="text-3xl shrink-0">{achievement.icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] pet-text-faint tracking-wider uppercase">🏆 成就解锁</div>
        <div className="text-sm font-semibold pet-text mt-0.5">{achievement.title}</div>
        <div className="text-xs pet-text-muted mt-0.5">{achievement.desc}</div>
      </div>
    </div>
  );
}

function AchievementToastStack({ queue, onDismiss }) {
  return (
    <div className="fixed bottom-5 right-5 z-10002 flex flex-col gap-2 pointer-events-none">
      {queue.slice(0, 3).map((a) => (
        <div key={a.id} className="pointer-events-auto">
          <AchievementToast achievement={a} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}

export default AchievementToastStack;

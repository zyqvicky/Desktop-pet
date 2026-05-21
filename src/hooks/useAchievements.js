import { useState, useEffect, useCallback, useRef } from 'react';
import { ACHIEVEMENTS } from '../lib/achievements';

const STORAGE_KEY = 'desktop-pet-achievements';

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { counters: {}, unlocked: {} };
    const parsed = JSON.parse(raw);
    return {
      counters: parsed.counters || {},
      unlocked: parsed.unlocked || {},
    };
  } catch {
    return { counters: {}, unlocked: {} };
  }
};

export function useAchievements() {
  const [state, setState] = useState(loadState);
  const [toastQueue, setToastQueue] = useState([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const trigger = useCallback((event) => {
    const cur = stateRef.current;
    const counters = { ...cur.counters };
    counters[event] = (counters[event] || 0) + 1;

    const unlocked = { ...cur.unlocked };
    const newlyUnlocked = [];

    for (const a of ACHIEVEMENTS) {
      if (a.event !== event) continue;
      if (unlocked[a.id]) continue;
      if (counters[event] >= a.target) {
        unlocked[a.id] = Date.now();
        newlyUnlocked.push(a);
      }
    }

    setState({ counters, unlocked });
    if (newlyUnlocked.length) {
      setToastQueue((q) => [...q, ...newlyUnlocked]);
    }
  }, []);

  const dismissToast = useCallback((id) => {
    setToastQueue((q) => q.filter((a) => a.id !== id));
  }, []);

  const list = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: !!state.unlocked[a.id],
    unlockedAt: state.unlocked[a.id] || null,
    progress: Math.min(state.counters[a.event] || 0, a.target),
  }));

  return {
    achievements: list,
    unlockedCount: Object.keys(state.unlocked).length,
    totalCount: ACHIEVEMENTS.length,
    trigger,
    toastQueue,
    dismissToast,
  };
}

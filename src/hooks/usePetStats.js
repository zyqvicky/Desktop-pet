import { useState, useEffect, useRef, useCallback } from 'react';

const STORAGE_KEY = 'desktop-pet-stats';
const TICK_MS = 5000;

const DEFAULT_STATS = { hunger: 80, mood: 80, energy: 80 };

// 衰减/恢复速率：每分钟变化量
const PASSIVE_RATE = { hunger: -1.0, mood: -0.5, energy: -0.15 };
const SLEEP_RATE = { hunger: -1.0, mood: 0, energy: 5.0 };

const clamp = (v) => Math.min(100, Math.max(0, v));

const loadStats = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw);
    return {
      hunger: clamp(parsed.hunger ?? DEFAULT_STATS.hunger),
      mood: clamp(parsed.mood ?? DEFAULT_STATS.mood),
      energy: clamp(parsed.energy ?? DEFAULT_STATS.energy),
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
};

export function usePetStats() {
  const [stats, setStats] = useState(loadStats);
  const [behaviorState, setBehaviorState] = useState('idle');
  const behaviorStateRef = useRef(behaviorState);
  behaviorStateRef.current = behaviorState;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  }, [stats]);

  // 周期性衰减
  useEffect(() => {
    const id = setInterval(() => {
      const rate = behaviorStateRef.current === 'sleep' ? SLEEP_RATE : PASSIVE_RATE;
      const factor = TICK_MS / 60000;
      setStats((s) => ({
        hunger: clamp(s.hunger + rate.hunger * factor),
        mood: clamp(s.mood + rate.mood * factor),
        energy: clamp(s.energy + rate.energy * factor),
      }));
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  const adjust = useCallback((delta) => {
    setStats((s) => ({
      hunger: clamp(s.hunger + (delta.hunger || 0)),
      mood: clamp(s.mood + (delta.mood || 0)),
      energy: clamp(s.energy + (delta.energy || 0)),
    }));
  }, []);

  const feed = useCallback(() => adjust({ hunger: 30, mood: 3 }), [adjust]);
  const play = useCallback(() => adjust({ hunger: -5, mood: 25, energy: -15 }), [adjust]);
  const pet = useCallback(() => adjust({ mood: 3 }), [adjust]);
  const walkTick = useCallback(() => adjust({ hunger: -1, mood: 1, energy: -0.8 }), [adjust]);

  // 玩耍：逗猫棒抓到一次
  const teaserCaught = useCallback(
    () => adjust({ mood: 20, energy: -10, hunger: -5 }),
    [adjust]
  );
  // 玩耍：听音乐每 tick（建议每 10s 调一次）
  const musicTick = useCallback(
    () => adjust({ mood: 3, energy: -1 }),
    [adjust]
  );

  // 根据数值决定下一个自发行为
  const pickBehavior = useCallback(() => {
    const { hunger, mood, energy } = stats;

    if (energy < 20) return 'sleep';
    if (hunger < 15) return 'idle'; // 饿了就懒得动

    // 心情高 → 更想走/兴奋；心情低 → 更想 idle
    const weights = {
      idle: 1 + (100 - mood) / 50,
      walk: 0.5 + mood / 80,
      sleep: energy < 40 ? 1.2 : 0.3,
    };
    const total = weights.idle + weights.walk + weights.sleep;
    let r = Math.random() * total;
    if ((r -= weights.idle) < 0) return 'idle';
    if ((r -= weights.walk) < 0) return 'walk';
    return 'sleep';
  }, [stats]);

  // 让 sleep 自动醒来的条件检查器：暴露给外部使用
  const shouldWakeFromSleep = useCallback(() => stats.energy >= 60, [stats.energy]);

  return {
    stats,
    feed,
    play,
    pet,
    walkTick,
    teaserCaught,
    musicTick,
    pickBehavior,
    shouldWakeFromSleep,
    setBehaviorState,
  };
}

import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'desktop-pet-greetings';

export const DEFAULT_GREETINGS = [
  { id: 'morning', label: '早上好', time: '10:00', message: '早上好呀，今天也加油！', enabled: true },
  { id: 'noon', label: '午安', time: '14:00', message: '下午好，要不要喝杯咖啡？', enabled: true },
  { id: 'off-work', label: '快下班', time: '18:30', message: '快要下班了，再坚持一下！', enabled: true },
];

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { list: DEFAULT_GREETINGS, lastFired: {} };
    const p = JSON.parse(raw);
    const ids = new Set((p.list || []).map((g) => g.id));
    // 合并新增默认项（升级时多了一个）
    const list = [
      ...(p.list || []),
      ...DEFAULT_GREETINGS.filter((g) => !ids.has(g.id)),
    ];
    return { list, lastFired: p.lastFired || {} };
  } catch {
    return { list: DEFAULT_GREETINGS, lastFired: {} };
  }
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const parseHHMM = (s) => {
  const [h, m] = (s || '0:0').split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
};

const currentMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

export function useGreetings({ say } = {}) {
  const [state, setState] = useState(load);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    if (!say) return;
    const tick = () => {
      const { list, lastFired } = stateRef.current;
      const today = todayKey();
      const now = currentMinutes();
      let changed = false;
      const nextLastFired = { ...lastFired };

      for (const g of list) {
        if (!g.enabled) continue;
        const target = parseHHMM(g.time);
        // 到点后 30 分钟窗口内若当天没触发过就触发一次（开宽容窗口避免错过）
        const inWindow = now >= target && now < target + 30;
        if (inWindow && nextLastFired[g.id] !== today) {
          say({ text: g.message || g.label, kind: 'greeting' });
          nextLastFired[g.id] = today;
          changed = true;
          break;
        }
      }

      if (changed) setState((s) => ({ ...s, lastFired: nextLastFired }));
    };

    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [say]);

  const upsert = useCallback((greeting) => {
    setState((s) => {
      const idx = s.list.findIndex((g) => g.id === greeting.id);
      const list = [...s.list];
      if (idx >= 0) list[idx] = { ...list[idx], ...greeting };
      else list.push(greeting);
      // 改了设置就清掉今天的"已触发"记录，让新时间立即生效
      const lastFired = { ...s.lastFired };
      delete lastFired[greeting.id];
      return { ...s, list, lastFired };
    });
  }, []);

  const remove = useCallback((id) => {
    setState((s) => ({ ...s, list: s.list.filter((g) => g.id !== id) }));
  }, []);

  return { greetings: state.list, upsert, remove };
}

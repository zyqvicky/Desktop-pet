import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'desktop-pet-reminders';

export const DEFAULT_REMINDERS = [
  { id: 'drink', label: '喝水', intervalMin: 30, message: '该喝水啦，给身体加点水分~', enabled: false },
  { id: 'stretch', label: '起身活动', intervalMin: 60, message: '坐太久了，起来走两步！', enabled: false },
];

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { list: DEFAULT_REMINDERS, lastFired: {} };
    const p = JSON.parse(raw);
    return {
      list: p.list || DEFAULT_REMINDERS,
      lastFired: p.lastFired || {},
    };
  } catch {
    return { list: DEFAULT_REMINDERS, lastFired: {} };
  }
};

let idSeq = 1;
const newId = () => `r-${Date.now()}-${idSeq++}`;

export function useReminders({ say, onTrigger } = {}) {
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
      const now = Date.now();
      let changed = false;
      const nextLastFired = { ...lastFired };

      for (const r of list) {
        if (!r.enabled || !r.intervalMin) continue;
        const last = nextLastFired[r.id] || 0;
        const intervalMs = r.intervalMin * 60_000;
        // 第一次启用：把 "上次触发时间" 当作刚开始计时，等待第一个间隔
        if (last === 0) {
          nextLastFired[r.id] = now;
          changed = true;
          continue;
        }
        if (now - last >= intervalMs) {
          say({ text: r.message || r.label, kind: 'reminder' });
          onTrigger?.(r);
          nextLastFired[r.id] = now;
          changed = true;
        }
      }

      if (changed) setState((s) => ({ ...s, lastFired: nextLastFired }));
    };

    const id = setInterval(tick, 30_000); // 半分钟检查一次
    tick();
    return () => clearInterval(id);
  }, [say, onTrigger]);

  const add = useCallback((reminder) => {
    setState((s) => ({
      ...s,
      list: [...s.list, { ...reminder, id: reminder.id || newId() }],
    }));
  }, []);

  const update = useCallback((id, patch) => {
    setState((s) => {
      const lastFired = { ...s.lastFired };
      // 改了 interval 或者从禁用→启用，重置计时器，避免用旧 lastFired 判断
      const target = s.list.find((r) => r.id === id);
      const intervalChanged = patch.intervalMin !== undefined && patch.intervalMin !== target?.intervalMin;
      const justEnabled = patch.enabled === true && target?.enabled === false;
      if (intervalChanged || justEnabled) {
        lastFired[id] = Date.now();
      }
      return {
        list: s.list.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        lastFired,
      };
    });
  }, []);

  const remove = useCallback((id) => {
    setState((s) => {
      const list = s.list.filter((r) => r.id !== id);
      const lastFired = { ...s.lastFired };
      delete lastFired[id];
      return { list, lastFired };
    });
  }, []);

  return { reminders: state.list, add, update, remove };
}

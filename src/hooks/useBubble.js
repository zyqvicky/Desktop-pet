import { useState, useEffect, useRef, useCallback } from 'react';

// kind 越大优先级越高，新消息只有同级或更高才能覆盖
const PRIORITY = { chat: 1, greeting: 2, reminder: 3 };
const DEFAULT_DURATION = { chat: 3500, greeting: 4500, reminder: 6500 };

let idSeq = 0;

export function useBubble() {
  const [current, setCurrent] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const say = useCallback(({ text, kind = 'chat', duration } = {}) => {
    if (!text) return;
    const newPriority = PRIORITY[kind] ?? 1;
    setCurrent((cur) => {
      if (cur && PRIORITY[cur.kind] > newPriority) return cur; // 不被低优先打断
      const ms = duration ?? DEFAULT_DURATION[kind] ?? 3000;
      const id = ++idSeq;
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCurrent((c) => (c && c.id === id ? null : c));
      }, ms);
      return { id, text, kind };
    });
  }, []);

  const clear = useCallback(() => {
    clearTimeout(timerRef.current);
    setCurrent(null);
  }, []);

  return { current, say, clear };
}

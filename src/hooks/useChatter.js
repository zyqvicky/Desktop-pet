import { useEffect, useRef } from 'react';

const CHATTER = {
  idle: [
    '在发呆呢…',
    '想出去走走',
    '你今天看起来不错',
    '陪我玩一会儿嘛',
    '世界好大，我想看看',
    '哼哼~',
    '今天天气真好',
  ],
  walk: ['出发！', '溜达溜达~', '到处看看'],
  sleep: ['Zzz…', '梦里都是肉骨头', '别吵我睡觉'],
  excited: ['好开心！', '嘿嘿嘿', '再来一次！'],
  hungry: ['肚子饿…', '想吃饭', '有吃的吗？'],
  tired: ['好困…', '想睡觉了', '撑不住了'],
  sad: ['…', '心情不太好', '抱抱我'],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// 间隔范围（ms）
const MIN_GAP = 40_000;
const MAX_GAP = 90_000;

export function useChatter({ stats, state, playMode, say, enabled = true }) {
  const lastSpokeRef = useRef(0);
  const ctxRef = useRef({ stats, state, playMode });
  ctxRef.current = { stats, state, playMode };

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      const { stats, state, playMode } = ctxRef.current;
      if (playMode) return; // 玩耍中不打扰

      const now = Date.now();
      const elapsed = now - lastSpokeRef.current;
      if (elapsed < MIN_GAP) return;
      // 时间越长，开口概率越高，达到 MAX_GAP 必开口
      const prob = Math.min(1, (elapsed - MIN_GAP) / (MAX_GAP - MIN_GAP));
      if (Math.random() > prob) return;

      let pool = CHATTER.idle;
      if (stats.hunger < 25) pool = CHATTER.hungry;
      else if (stats.energy < 25) pool = CHATTER.tired;
      else if (stats.mood < 25) pool = CHATTER.sad;
      else if (state === 'walk') pool = CHATTER.walk;
      else if (state === 'sleep') pool = CHATTER.sleep;
      else if (state === 'excited') pool = CHATTER.excited;

      say({ text: pick(pool), kind: 'chat' });
      lastSpokeRef.current = now;
    };

    const id = setInterval(tick, 8_000);
    return () => clearInterval(id);
  }, [enabled, say]);
}

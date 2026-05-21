import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'desktop-pet-theme';

export const THEMES = [
  { id: 'light', label: '默认', preview: '#ffffff' },
  { id: 'dark', label: '暗夜', preview: '#26262a' },
  { id: 'candy', label: '糖果', preview: '#ffd2e8' },
  { id: 'forest', label: '森林', preview: '#a7d4b0' },
  { id: 'ocean', label: '海洋', preview: '#bfdbfe' },
  { id: 'lavender', label: '薰衣草', preview: '#ddcff5' },
  { id: 'sunset', label: '日落', preview: '#fecdba' },
  { id: 'cream', label: '奶咖', preview: '#f5e6c8' },
  { id: 'matcha', label: '抹茶', preview: '#dcf0c8' },
  { id: 'cyberpunk', label: '赛博朋克', preview: '#a855f7' },
];

const loadTheme = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v && THEMES.some((t) => t.id === v)) return v;
  } catch {}
  return 'light';
};

export function useTheme() {
  const [theme, setThemeState] = useState(loadTheme);

  useEffect(() => {
    document.body.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
  }, [theme]);

  const setTheme = useCallback((id) => {
    if (THEMES.some((t) => t.id === id)) setThemeState(id);
  }, []);

  return { theme, setTheme };
}

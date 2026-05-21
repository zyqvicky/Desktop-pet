import { useState, useEffect, useCallback } from 'react';
import { MUSIC_TRACKS } from '../lib/musicTracks';

const getIpc = () => {
  try {
    return window.require('electron').ipcRenderer;
  } catch {
    return null;
  }
};

export function useMusicLibrary() {
  const [tracks, setTracks] = useState([]);
  const [musicDir, setMusicDir] = useState('');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const ipc = getIpc();
    if (!ipc) {
      // 浏览器调试模式：用静态曲目
      setTracks(MUSIC_TRACKS);
      setLoading(false);
      return;
    }
    try {
      const [list, dir] = await Promise.all([
        ipc.invoke('music:list'),
        ipc.invoke('music:dir'),
      ]);
      setTracks(list || []);
      setMusicDir(dir || '');
    } catch (err) {
      console.warn('扫描音乐失败:', err);
      setTracks([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  const openMusicDir = useCallback(() => {
    const ipc = getIpc();
    if (ipc) ipc.send('music:open-dir');
  }, []);

  return { tracks, musicDir, loading, refresh, openMusicDir };
}

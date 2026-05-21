import { useEffect, useState, useCallback, useRef } from 'react';

const getIpc = () => {
  try {
    return window.require('electron').ipcRenderer;
  } catch {
    return null;
  }
};

const DISMISS_KEY = 'desktop-pet-update-dismissed';

const loadDismissed = () => {
  try {
    return JSON.parse(localStorage.getItem(DISMISS_KEY) || '{}');
  } catch {
    return {};
  }
};

export function useUpdater() {
  // status: 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'not-available' | 'error'
  const [status, setStatus] = useState('idle');
  const [info, setInfo] = useState(null);     // { version, releaseNotes, ... }
  const [progress, setProgress] = useState(null); // { percent, transferred, total }
  const [error, setError] = useState(null);
  const [currentVersion, setCurrentVersion] = useState('');
  // 用户手动点了 "稍后" 的版本，下次不再自动弹
  const dismissedRef = useRef(loadDismissed());

  useEffect(() => {
    const ipc = getIpc();
    if (!ipc) return;

    ipc.invoke('updater:current-version').then(setCurrentVersion).catch(() => {});

    const handlers = {
      'updater:checking': () => setStatus('checking'),
      'updater:available': (_e, payload) => {
        setInfo(payload);
        setStatus('downloading');
      },
      'updater:not-available': (_e, payload) => {
        setInfo(payload);
        setStatus('not-available');
      },
      'updater:progress': (_e, p) => {
        setProgress(p);
        setStatus('downloading');
      },
      'updater:downloaded': (_e, payload) => {
        setInfo(payload);
        setStatus('downloaded');
      },
      'updater:error': (_e, msg) => {
        setError(msg);
        setStatus('error');
      },
    };

    Object.entries(handlers).forEach(([ch, fn]) => ipc.on(ch, fn));
    return () => {
      Object.entries(handlers).forEach(([ch, fn]) => ipc.removeListener(ch, fn));
    };
  }, []);

  const checkNow = useCallback(async () => {
    const ipc = getIpc();
    if (!ipc) {
      setStatus('error');
      setError('未在 Electron 环境，无法检查更新');
      return;
    }
    setStatus('checking');
    setError(null);
    const res = await ipc.invoke('updater:check');
    if (!res.ok) {
      setStatus('error');
      setError(res.error);
    }
  }, []);

  const installNow = useCallback(() => {
    const ipc = getIpc();
    if (ipc) ipc.send('updater:quit-and-install');
  }, []);

  const dismiss = useCallback(() => {
    if (info?.version) {
      dismissedRef.current[info.version] = Date.now();
      try {
        localStorage.setItem(DISMISS_KEY, JSON.stringify(dismissedRef.current));
      } catch {}
    }
    setStatus('idle');
  }, [info]);

  const isDismissed = info?.version && !!dismissedRef.current[info.version];

  return {
    status,
    info,
    progress,
    error,
    currentVersion,
    checkNow,
    installNow,
    dismiss,
    isDismissed,
  };
}

// Toggles Electron click-through based on whether the cursor is over an
// element marked with `data-pet-interactive`. When ignoreMouseEvents is true
// with `forward: true`, mousemove events still reach the renderer so we can
// keep evaluating the cursor position.

let ipcRenderer = null;
try {
  if (typeof window !== 'undefined' && window.require) {
    ipcRenderer = window.require('electron').ipcRenderer;
  }
} catch {
  ipcRenderer = null;
}

export function installPetMouseBridge() {
  if (!ipcRenderer) return;

  let ignoring = true;

  const setIgnore = (next) => {
    if (next === ignoring) return;
    ignoring = next;
    ipcRenderer.send('pet:set-ignore-mouse', next);
  };

  document.addEventListener('mousemove', (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const interactive = !!(el && el.closest('[data-pet-interactive]'));
    setIgnore(!interactive);
  });
}
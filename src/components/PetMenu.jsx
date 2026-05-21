import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { THEMES } from '../hooks/useTheme';

const PET_SIZE = 144;
const GAP = 8;
const SCREEN_PAD = 8;

function PetMenu({
  position,
  onClose,
  onFeed,
  onSleep,
  onWake,
  onStartTeaser,
  onStartMusic,
  onStopPlay,
  onShowAchievements,
  onShowSettings,
  onCheckUpdate,
  onOpenMusicDir,
  isSleeping,
  playMode,
  musicAvailable,
  theme,
  onThemeChange,
  currentVersion,
}) {
  const menuRef = useRef();
  const [submenu, setSubmenu] = useState(null); // null | 'play' | 'theme'
  const [coords, setCoords] = useState({
    left: position.x + PET_SIZE + GAP,
    top: position.y,
    visible: false,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useLayoutEffect(() => {
    if (!menuRef.current) return;
    const { width, height } = menuRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = position.x + PET_SIZE + GAP;
    if (left + width + SCREEN_PAD > vw) {
      const leftSide = position.x - width - GAP;
      left = leftSide >= SCREEN_PAD ? leftSide : Math.max(SCREEN_PAD, vw - width - SCREEN_PAD);
    }

    let top = position.y;
    if (top + height + SCREEN_PAD > vh) top = vh - height - SCREEN_PAD;
    if (top < SCREEN_PAD) top = SCREEN_PAD;

    setCoords({ left, top, visible: true });
  }, [position.x, position.y, submenu, playMode, isSleeping]);

  const wrap = (fn) => () => {
    fn?.();
    onClose();
  };

  const topItems = [
    { icon: '🍖', label: '喂食', action: wrap(onFeed) },
    playMode
      ? {
          icon: '⏹',
          label: playMode === 'teaser' ? '停止吸引' : '停止音乐',
          action: wrap(onStopPlay),
          danger: true,
        }
      : {
          icon: '🎮',
          label: '玩耍',
          action: () => setSubmenu('play'),
          hasSubmenu: true,
        },
    isSleeping
      ? { icon: '⏰', label: '叫醒', action: wrap(onWake) }
      : { icon: '💤', label: '睡觉', action: wrap(onSleep) },
    { icon: '🏆', label: '成就', action: wrap(onShowAchievements) },
    { icon: '⚙️', label: '设置', action: wrap(onShowSettings) },
    { icon: '🔄', label: '检查更新', hint: currentVersion ? `当前 v${currentVersion}` : null, action: wrap(onCheckUpdate) },
    { icon: '🎨', label: '主题', action: () => setSubmenu('theme'), hasSubmenu: true },
  ];

  const playItems = [
    {
      icon: '🥩',
      label: '吸引注意力',
      hint: '拖动鼠标 · ESC 退出',
      action: wrap(onStartTeaser),
    },
    {
      icon: '🎵',
      label: '听音乐',
      hint: musicAvailable ? '随机播放一首' : '点下面打开目录添加 mp3',
      action: musicAvailable ? wrap(onStartMusic) : null,
      disabled: !musicAvailable,
    },
    {
      icon: '📁',
      label: '打开音乐目录',
      hint: '把 mp3 放进去后会自动出现',
      action: wrap(onOpenMusicDir),
    },
  ];

  const showingSubmenu = !!submenu;
  const headerLabel = submenu === 'play' ? '玩耍' : submenu === 'theme' ? '主题' : null;

  return (
    <div
      ref={menuRef}
      data-pet-interactive
      className="
        fixed z-10000
        min-w-60
        rounded-2xl overflow-hidden
        pet-surface backdrop-blur-md
        pet-shadow
        animate-menu-appear
      "
      style={{
        left: `${coords.left}px`,
        top: `${coords.top}px`,
        visibility: coords.visible ? 'visible' : 'hidden',
        border: '1px solid var(--pet-border)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b pet-border-color">
        <div className="flex items-center gap-1.5 text-xs font-medium pet-text-muted tracking-wide">
          {showingSubmenu ? (
            <button
              type="button"
              onClick={() => setSubmenu(null)}
              className="flex items-center gap-1 pet-text-muted hover:opacity-80 cursor-pointer"
            >
              <span>‹</span>
              <span>{headerLabel}</span>
            </button>
          ) : (
            <>
              <span>🐾</span>
              <span className="uppercase">桌宠菜单</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭菜单"
          className="
            w-6 h-6 flex items-center justify-center
            rounded-full
            pet-text-faint hover:pet-text
            hover:pet-surface-hover
            text-xs leading-none
            transition-colors duration-150
            cursor-pointer
          "
        >
          ✕
        </button>
      </div>

      {/* Body */}
      {submenu === 'theme' ? (
        <ThemePicker theme={theme} onChange={onThemeChange} />
      ) : (
        <ul className="list-none m-0 p-1.5">
          {(submenu === 'play' ? playItems : topItems).map((item, index) => (
            <li
              key={index}
              onClick={item.disabled ? undefined : item.action}
              className={`
                group
                px-3 py-2 mx-0.5 my-0.5
                rounded-lg
                transition-all duration-150
                flex items-center gap-3
                text-sm
                ${item.disabled
                  ? 'opacity-50 cursor-not-allowed'
                  : item.danger
                    ? 'cursor-pointer text-red-500 hover:text-red-600 hover:bg-red-500/10'
                    : 'cursor-pointer hover:pet-surface-hover'}
              `}
            >
              <span className="text-lg w-6 text-center transition-transform duration-150 group-hover:scale-110">
                {item.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{item.label}</div>
                {item.hint && (
                  <div className="text-[10px] pet-text-faint mt-0.5">{item.hint}</div>
                )}
              </div>
              {item.hasSubmenu && (
                <span className="pet-text-faint text-sm">›</span>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* Footer / Exit */}
      {!showingSubmenu && (
        <div className="border-t pet-border-color p-1.5">
          <button
            type="button"
            onClick={() => {
              try {
                window.require('electron').ipcRenderer.send('app:quit');
              } catch {
                window.close();
              }
            }}
            className="
              w-full px-3 py-2
              rounded-lg
              cursor-pointer
              transition-all duration-150
              hover:bg-red-500/10
              flex items-center gap-3
              text-sm text-red-500 hover:text-red-600
            "
          >
            <span className="text-lg w-6 text-center">🚪</span>
            <span className="flex-1 text-left font-medium">退出</span>
          </button>
        </div>
      )}
    </div>
  );
}

function ThemePicker({ theme, onChange }) {
  return (
    <ul className="list-none m-0 p-1.5">
      {THEMES.map((t) => {
        const active = t.id === theme;
        return (
          <li
            key={t.id}
            onClick={() => onChange?.(t.id)}
            className={`
              px-3 py-2 mx-0.5 my-0.5
              rounded-lg cursor-pointer
              transition-all duration-150
              flex items-center gap-3 text-sm
              hover:pet-surface-hover
            `}
          >
            <span
              className="w-6 h-6 rounded-full border"
              style={{
                backgroundColor: t.preview,
                borderColor: 'var(--pet-border)',
              }}
            />
            <span className="flex-1 font-medium">{t.label}</span>
            {active && <span className="pet-text-muted text-base">✓</span>}
          </li>
        );
      })}
    </ul>
  );
}

export default PetMenu;

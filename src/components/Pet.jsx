import React, { useState, useEffect, useRef, useCallback } from 'react';
import clsx from 'clsx';
import PetMenu from './PetMenu';
import PetStatsBar from './PetStatsBar';
import MusicNotes from './MusicNotes';
import TeaserCursor from './TeaserCursor';
import LowStatBubble from './LowStatBubble';
import Onboarding, { hasOnboarded } from './Onboarding';
import AchievementToastStack from './AchievementToast';
import AchievementsPanel from './AchievementsPanel';
import SpeechBubble from './SpeechBubble';
import SettingsPanel from './SettingsPanel';
import UpdateBanner from './UpdateBanner';
import { usePetStats } from '../hooks/usePetStats';
import { useTheme } from '../hooks/useTheme';
import { useAchievements } from '../hooks/useAchievements';
import { useMusicLibrary } from '../hooks/useMusicLibrary';
import { useBubble } from '../hooks/useBubble';
import { useChatter } from '../hooks/useChatter';
import { useGreetings } from '../hooks/useGreetings';
import { useReminders } from '../hooks/useReminders';
import { useUpdater } from '../hooks/useUpdater';
import { assetUrl } from '../lib/assetUrl';

const PET_SIZE = 144; // w-36 h-36
const PET_HALF = PET_SIZE / 2;
const TEASER_CATCH_DIST = 50;
const TEASER_SPEED = 3; // px per frame，约 180px/s
const MUSIC_TICK_MS = 10_000;

function Pet() {
  const [state, setState] = useState('idle');
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [moveDuration, setMoveDuration] = useState(500);
  const [hovered, setHovered] = useState(false);
  const [playMode, setPlayMode] = useState(null); // null | 'teaser' | 'music'
  const [currentTrack, setCurrentTrack] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(() => !hasOnboarded());
  const [showAchievements, setShowAchievements] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const {
    stats,
    feed,
    pet: petAction,
    walkTick,
    teaserCaught,
    musicTick,
    pickBehavior,
    shouldWakeFromSleep,
    setBehaviorState,
  } = usePetStats();

  const { theme, setTheme } = useTheme();
  const { tracks: musicTracks, openMusicDir } = useMusicLibrary();
  const {
    achievements,
    unlockedCount,
    totalCount,
    trigger: triggerAchievement,
    toastQueue,
    dismissToast,
  } = useAchievements();

  const { current: bubble, say } = useBubble();
  useChatter({ stats, state, playMode, say });
  const { greetings, upsert: upsertGreeting } = useGreetings({ say });
  const handleReminderTrigger = useCallback(() => {
    try {
      window.require('electron').ipcRenderer.send('pet:bring-to-top', 6500);
    } catch {}
  }, []);
  const { reminders, add: addReminder, update: updateReminder, remove: removeReminder } = useReminders({
    say,
    onTrigger: handleReminderTrigger,
  });
  const updater = useUpdater();

  const stateRef = useRef(state);
  stateRef.current = state;
  const positionRef = useRef(position);
  positionRef.current = position;
  const playModeRef = useRef(playMode);
  playModeRef.current = playMode;
  const audioRef = useRef(null);

  // 同步当前状态给 hook（衰减速率切换 sleep/awake）
  useEffect(() => {
    setBehaviorState(state);
  }, [state, setBehaviorState]);

  const animations = {
    idle: assetUrl('/assets/pet-idle.gif'),
    walk: assetUrl('/assets/pet-walk.gif'),
    sleep: assetUrl('/assets/pet-sleep.gif'),
    excited: assetUrl('/assets/pet-excited.gif'),
  };

  // 自发行为 tick
  useEffect(() => {
    if (isDragging || playMode) return;

    const behaviorTimer = setInterval(() => {
      if (stateRef.current === 'sleep') {
        if (shouldWakeFromSleep()) setState('idle');
        return;
      }
      if (stateRef.current === 'excited') return;

      const next = pickBehavior();
      if (next === 'walk') {
        startWalk();
      } else {
        setState(next);
      }
    }, 5000);

    return () => clearInterval(behaviorTimer);
  }, [isDragging, playMode, pickBehavior, shouldWakeFromSleep]);

  // 走路：随机方向 + 距离，按速度匀速走过去
  const startWalk = () => {
    const speed = 0.08;
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 140;

    const padding = 20;
    const maxX = window.innerWidth - 200;
    const maxY = window.innerHeight - 200;
    const targetX = Math.min(Math.max(padding, position.x + Math.cos(angle) * distance), maxX);
    const targetY = Math.min(Math.max(padding, position.y + Math.sin(angle) * distance), maxY);

    const actualDist = Math.hypot(targetX - position.x, targetY - position.y);
    const duration = Math.max(800, actualDist / speed);

    walkTick();
    setMoveDuration(duration);
    setState('walk');
    setPosition({ x: targetX, y: targetY });

    setTimeout(() => {
      setState('idle');
      setMoveDuration(500);
    }, duration);
  };

  // 逗猫棒：追鼠标
  useEffect(() => {
    if (playMode !== 'teaser') return;

    const mouseRef = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const handleMove = (e) => {
      mouseRef.x = e.clientX;
      mouseRef.y = e.clientY;
    };
    document.addEventListener('mousemove', handleMove);

    setState('walk');

    let raf;
    const tick = () => {
      const cx = positionRef.current.x + PET_HALF;
      const cy = positionRef.current.y + PET_HALF;
      const dx = mouseRef.x - cx;
      const dy = mouseRef.y - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < TEASER_CATCH_DIST) {
        teaserCaught();
        triggerAchievement('teaser-caught');
        setState('excited');
        setPlayMode(null);
        setTimeout(() => {
          if (stateRef.current === 'excited') setState('idle');
        }, 1500);
        return;
      }

      const step = Math.min(TEASER_SPEED, dist - TEASER_CATCH_DIST);
      setPosition({
        x: positionRef.current.x + (dx / dist) * step,
        y: positionRef.current.y + (dy / dist) * step,
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const handleKey = (e) => {
      if (e.key === 'Escape') setPlayMode(null);
    };
    document.addEventListener('keydown', handleKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('keydown', handleKey);
      if (stateRef.current === 'walk') setState('idle');
    };
  }, [playMode, teaserCaught]);

  // 听音乐：播放 + 周期性数值反馈
  useEffect(() => {
    if (playMode !== 'music') return;
    if (!musicTracks.length) {
      setPlayMode(null);
      return;
    }

    const track = musicTracks[Math.floor(Math.random() * musicTracks.length)];
    setCurrentTrack(track);

    const audio = new Audio(track.src.startsWith('music://') ? track.src : assetUrl(track.src));
    audio.volume = 0.5;
    audio.addEventListener('error', () => {
      console.warn('[music] audio error:', audio.error?.code, audio.error?.message, 'src:', audio.src);
      setPlayMode(null);
    });
    audio.play().catch((err) => {
      console.warn('[music] play() rejected:', err);
      setPlayMode(null);
    });
    audio.addEventListener('ended', () => setPlayMode(null));
    audioRef.current = audio;

    musicTick();
    const tickId = setInterval(musicTick, MUSIC_TICK_MS);

    return () => {
      clearInterval(tickId);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      setCurrentTrack(null);
    };
  }, [playMode, musicTick, musicTracks]);

  // 点击交互
  const handleClick = (e) => {
    e.stopPropagation();
    if (playMode) return;
    petAction();
    triggerAchievement('pet');
    setState('excited');
    setTimeout(() => setState('idle'), 1500);
  };

  // 右键菜单
  const handleContextMenu = (e) => {
    e.preventDefault();
    setShowMenu(true);
  };

  // 拖拽处理
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    if (playMode === 'teaser') return; // 逗猫棒时不能拖拽

    e.preventDefault();
    setIsDragging(true);
    const startX = e.clientX - position.x;
    const startY = e.clientY - position.y;

    const handleMouseMove = (moveEvent) => {
      const maxX = window.innerWidth - PET_SIZE;
      const maxY = window.innerHeight - PET_SIZE;
      setPosition({
        x: Math.max(0, Math.min(maxX, moveEvent.clientX - startX)),
        y: Math.max(0, Math.min(maxY, moveEvent.clientY - startY)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // 菜单行为
  const handleFeed = () => {
    feed();
    triggerAchievement('feed');
    setState('excited');
    setTimeout(() => setState('idle'), 1500);
  };
  const handleSleep = () => {
    triggerAchievement('sleep');
    setState('sleep');
  };
  const handleWake = () => setState('idle');
  const handleStartTeaser = () => {
    triggerAchievement('teaser-start');
    setPlayMode('teaser');
  };
  const handleStartMusic = () => {
    triggerAchievement('music-start');
    setPlayMode('music');
  };
  const handleStopPlay = () => setPlayMode(null);

  const getAnimationClass = () => {
    const animationMap = {
      excited: 'animate-bounce',
      walk: 'animate-walk',
      sleep: 'animate-sleep',
    };
    return animationMap[state] || '';
  };

  const transitionStyle =
    isDragging || playMode === 'teaser'
      ? 'none'
      : `left ${moveDuration}ms linear, top ${moveDuration}ms linear`;

  return (
    <>
      <div
        data-pet-interactive
        className={clsx(
          'fixed w-36 h-36 z-9999',
          isDragging ? 'cursor-grabbing' : 'cursor-grab',
          getAnimationClass(),
          'no-drag'
        )}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          transition: transitionStyle,
        }}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {hovered && !playMode && <PetStatsBar stats={stats} />}

        {!hovered && !playMode && state !== 'sleep' && (
          <LowStatBubble stats={stats} />
        )}

        <SpeechBubble bubble={bubble} />

        {playMode === 'music' && <MusicNotes />}

        {playMode === 'music' && currentTrack && (
          <div
            className="
              absolute -bottom-7 left-1/2 -translate-x-1/2
              px-2.5 py-1 rounded-full
              bg-white/40 backdrop-blur-md text-black text-[11px]
              shadow-md pointer-events-none
              whitespace-nowrap
            "
          >
            🎵 {currentTrack.title}
          </div>
        )}

        <img
          src={animations[state]}
          alt="桌面宠物"
          draggable={false}
          className="w-full h-full pointer-events-none drop-shadow-lg select-none"
        />

        {state === 'excited' && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-2">
            <span className="text-xl animate-float-up">❤️</span>
            <span className="text-xl animate-float-up [animation-delay:0.2s]">❤️</span>
            <span className="text-xl animate-float-up [animation-delay:0.4s]">❤️</span>
          </div>
        )}
      </div>

      {playMode === 'teaser' && <TeaserCursor />}

      {showOnboarding && <Onboarding onClose={() => setShowOnboarding(false)} />}

      {showAchievements && (
        <AchievementsPanel
          achievements={achievements}
          unlockedCount={unlockedCount}
          totalCount={totalCount}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showSettings && (
        <SettingsPanel
          reminders={reminders}
          onAddReminder={addReminder}
          onUpdateReminder={updateReminder}
          onRemoveReminder={removeReminder}
          greetings={greetings}
          onUpsertGreeting={upsertGreeting}
          onClose={() => setShowSettings(false)}
        />
      )}

      <AchievementToastStack queue={toastQueue} onDismiss={dismissToast} />

      <UpdateBanner
        status={updater.status}
        info={updater.info}
        progress={updater.progress}
        error={updater.error}
        currentVersion={updater.currentVersion}
        onInstall={updater.installNow}
        onDismiss={updater.dismiss}
        onCheck={updater.checkNow}
      />

      {showMenu && (
        <PetMenu
          position={position}
          onClose={() => setShowMenu(false)}
          onFeed={handleFeed}
          onSleep={handleSleep}
          onWake={handleWake}
          onStartTeaser={handleStartTeaser}
          onStartMusic={handleStartMusic}
          onStopPlay={handleStopPlay}
          onShowAchievements={() => setShowAchievements(true)}
          onShowSettings={() => setShowSettings(true)}
          onCheckUpdate={updater.checkNow}
          currentVersion={updater.currentVersion}
          isSleeping={state === 'sleep'}
          playMode={playMode}
          musicAvailable={musicTracks.length > 0}
          onOpenMusicDir={openMusicDir}
          theme={theme}
          onThemeChange={setTheme}
        />
      )}
    </>
  );
}

export default Pet;

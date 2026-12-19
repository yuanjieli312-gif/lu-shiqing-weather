import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from './config/loveConfig';
import {
  CompactStroke,
  fetchLoftEvents,
  getCachedLoftEvents,
  getStoredRole,
  getStoredRoomCode,
  getUnreadNoteCount,
  LoftAccessoryId,
  LoftActiveTreat,
  LoftDecorId,
  LoftEvent,
  LoftGameId,
  LoftLampMode,
  LoftMood,
  LoftNudgeId,
  LoftSenderRole,
  LoftSyncStatus,
  LoftTreatId,
  LoftWeather,
  markLoftRead,
  mergeLoftEvents,
  normalizeRoomCode,
  publishLoftEvent,
  reduceLoftState,
  setStoredRole,
  setStoredRoomCode,
  subscribeLoftEvents,
} from './services/loftSync';
import { loadPersistedState, PersistedState, recordVisit, savePersistedState } from './utils/storage';
import { soundEngine } from './utils/soundEngine';
import { TouchSparkles } from './components/TouchSparkles';
import { HandDrawnHeartIcon } from './components/HandDrawnIcons';
import { SecretLoveLetterModal } from './components/SecretLoveLetterModal';
import { SecretStarfield } from './components/SecretStarfield';
import { LoftDoorIntro } from './components/loft/LoftDoorIntro';
import { FoggyWindowLayer } from './components/loft/FoggyWindowLayer';
import { LivingDuckling, WalkCommand } from './components/loft/LivingDuckling';
import { RoomItemsLayer } from './components/loft/RoomItemsLayer';
import { WorryBubblesLayer } from './components/loft/WorryBubblesLayer';
import { ActiveRemoteNudge, RemoteNudgeOverlay } from './components/loft/RemoteNudgeOverlay';
import { ActiveTray, LoftActionDock, LoftTopHud } from './components/loft/LoftActionDock';
import { CorkboardModal } from './components/loft/CorkboardModal';
import { LoftLetterSheet } from './components/loft/LoftLetterSheet';
import { LoftTreasureModal } from './components/loft/LoftTreasureModal';
import { ArcadeTab, LoftArcadeModal } from './components/loft/LoftArcadeModal';
import { DoodlePreviewSvg } from './components/loft/CoopDoodlePad';
import { RoomDecorLayer } from './components/loft/RoomDecorLayer';
import { LoftDecorShopModal } from './components/loft/LoftDecorShopModal';

const LAMP_ORDER: LoftLampMode[] = ['warm', 'bright', 'off'];
const LAMP_LABELS: Record<LoftLampMode, string> = {
  off: '熄灯',
  warm: '暖光',
  bright: '明亮',
};

const DOOR_SESSION_KEY = 'lsq_loft_door_entered_v3';
const LOCAL_CANDY_STORAGE_KEY = 'lsq_loft_local_candies_v4';

function loadLocalCandyBonus(): number {
  try {
    const raw = window.localStorage.getItem(LOCAL_CANDY_STORAGE_KEY);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function saveLocalCandyBonus(val: number): void {
  try {
    window.localStorage.setItem(LOCAL_CANDY_STORAGE_KEY, String(Math.max(0, Math.floor(val))));
  } catch {
    // ignore storage quota error
  }
}

function hasEnteredDoorInSession(): boolean {
  try {
    return window.sessionStorage.getItem(DOOR_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sessionMountedAtRef = useRef<number>(Date.now());
  const seenPokeIdsRef = useRef<Set<string>>(new Set());
  const nudgeTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const [isReturning, setIsReturning] = useState(false);
  const [doorOpen, setDoorOpen] = useState<boolean>(() => !hasEnteredDoorInSession());

  const [role, setRole] = useState<LoftSenderRole>(() => getStoredRole());
  const [roomCode, setRoomCode] = useState<string>(() => getStoredRoomCode());
  const [events, setEvents] = useState<LoftEvent[]>(() => getCachedLoftEvents(getStoredRoomCode()));
  const [syncStatus, setSyncStatus] = useState<LoftSyncStatus>(() => ({
    mode: 'cloud',
    connected: false,
    lastSyncedAt: null,
    roomCode: getStoredRoomCode(),
    providerName: '正在连接双人小屋…',
  }));

  const [musicOn, setMusicOn] = useState(soundEngine.getEnabled());
  const [activeTray, setActiveTray] = useState<ActiveTray>('none');
  const [corkboardOpen, setCorkboardOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [letterInitialTab, setLetterInitialTab] = useState<'letter' | 'calendar'>('letter');
  const [treasureOpen, setTreasureOpen] = useState(false);
  const [decorShopOpen, setDecorShopOpen] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [arcadeInitialTab, setArcadeInitialTab] = useState<ArcadeTab>('catch_duck');
  const [starfieldOpen, setStarfieldOpen] = useState(false);
  const [secretLetterOpen, setSecretLetterOpen] = useState(false);

  const [walkCommand, setWalkCommand] = useState<WalkCommand | null>(null);
  const [rugRipple, setRugRipple] = useState<{ id: number; x: number; y: number } | null>(null);
  const [toyBall, setToyBall] = useState<{ id: number; x: number; y: number } | null>(null);
  const [activeNudge, setActiveNudge] = useState<ActiveRemoteNudge | null>(null);
  const [globalToast, setGlobalToast] = useState<{ id: number; text: string } | null>(null);
  const [localPopBonus, setLocalPopBonus] = useState(0);
  const [localCandyBonus, setLocalCandyBonus] = useState<number>(() => loadLocalCandyBonus());
  const ballTimerRef = useRef<number | null>(null);

  const addLocalCandies = useCallback((delta: number) => {
    setLocalCandyBonus((prev) => {
      const next = Math.max(0, prev + delta);
      saveLocalCandyBonus(next);
      return next;
    });
  }, []);

  const worldState = useMemo(() => {
    const base = reduceLoftState(events);
    const availableCandies = Math.max(0, base.earnedCandies + localCandyBonus - base.spentCandies);
    return {
      ...base,
      warmthScore: base.warmthScore + localPopBonus,
      starCandies: availableCandies,
    };
  }, [events, localPopBonus, localCandyBonus]);

  const canAffordDecor = useMemo(
    () =>
      LOVE_CONFIG.loft.decorCatalog.some(
        (d) => !worldState.unlockedDecors.includes(d.id) && worldState.starCandies >= d.cost
      ),
    [worldState.unlockedDecors, worldState.starCandies]
  );

  const unreadNotes = useMemo(
    () => (corkboardOpen ? 0 : getUnreadNoteCount(events, roomCode, role)),
    [events, roomCode, role, corkboardOpen]
  );

  const showToast = useCallback((text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setGlobalToast({ id: Date.now(), text });
    toastTimerRef.current = window.setTimeout(() => setGlobalToast(null), 3000);
  }, []);

  const triggerNudgeVisual = useCallback(
    (id: string, nudgeId: LoftNudgeId, sender: LoftSenderRole) => {
      if (seenPokeIdsRef.current.has(id)) return;
      seenPokeIdsRef.current.add(id);

      if (nudgeId === 'doorbell') {
        soundEngine.playDoorbell();
      } else {
        soundEngine.playMagicChime();
      }
      setActiveNudge({ id, nudgeId, sender });
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = window.setTimeout(() => setActiveNudge(null), 3200);
    },
    []
  );

  useEffect(() => {
    document.title = LOVE_CONFIG.siteTitle;
    const visit = recordVisit();
    setPersisted(visit.state);
    setIsReturning(visit.isReturning);
  }, []);

  const refreshCloud = useCallback(async () => {
    const res = await fetchLoftEvents(roomCode);
    setEvents((prev) => mergeLoftEvents(prev, res.events));
    setSyncStatus(res.status);
  }, [roomCode]);

  // 订阅 SSE + 智能 4 秒轮询兜底
  useEffect(() => {
    let active = true;
    const initialCached = getCachedLoftEvents(roomCode);
    setEvents(initialCached);
    for (const evt of initialCached) {
      if (evt.kind === 'poke') seenPokeIdsRef.current.add(evt.id);
    }

    void fetchLoftEvents(roomCode).then((res) => {
      if (!active) return;
      for (const evt of res.events) {
        if (evt.kind === 'poke' && evt.createdAt < sessionMountedAtRef.current - 12000) {
          seenPokeIdsRef.current.add(evt.id);
        }
      }
      setEvents(res.events);
      setSyncStatus(res.status);
    });

    const unsub = subscribeLoftEvents(roomCode, {
      onEvent: (evt, all) => {
        if (!active) return;
        setEvents(all);
        if (evt.kind === 'poke' && evt.createdAt >= sessionMountedAtRef.current - 12000) {
          triggerNudgeVisual(evt.id, evt.nudgeId, evt.sender);
        }
      },
      onCacheSync: (all) => {
        if (active) setEvents(all);
      },
      onConnectionChange: (connected) => {
        if (!active) return;
        setSyncStatus((prev) => ({
          ...prev,
          mode: connected ? 'cloud' : prev.mode,
          connected,
          lastSyncedAt: connected ? Date.now() : prev.lastSyncedAt,
          providerName: connected ? '小屋云端实时同步中' : '自动重连中…',
        }));
      },
    });

    const pollTimer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void fetchLoftEvents(roomCode).then((res) => {
        if (!active) return;
        for (const evt of res.events) {
          if (evt.kind === 'poke' && evt.createdAt >= sessionMountedAtRef.current - 12000) {
            triggerNudgeVisual(evt.id, evt.nudgeId, evt.sender);
          }
        }
        setEvents((prev) => mergeLoftEvents(prev, res.events));
        setSyncStatus(res.status);
      });
    }, 4000);

    return () => {
      active = false;
      unsub();
      window.clearInterval(pollTimer);
    };
  }, [roomCode, triggerNudgeVisual]);

  useEffect(() => {
    if (corkboardOpen) {
      markLoftRead(roomCode, Date.now());
    }
  }, [corkboardOpen, events.length, roomCode]);

  const handleFindHeart = useCallback(
    (heartId: string, label: string) => {
      setPersisted((prev) => {
        if (prev.foundHearts.includes(heartId)) return prev;
        soundEngine.playPopHeart();
        const nextHearts = [...prev.foundHearts, heartId];
        const next: PersistedState = { ...prev, foundHearts: nextHearts };
        savePersistedState(next);
        if (nextHearts.length >= LOVE_CONFIG.easterEggs.totalHiddenHearts) {
          soundEngine.playMagicChime();
          showToast('集齐全部 5 颗隐藏小心心，解锁额外隐藏情书 ♥');
          window.setTimeout(() => setSecretLetterOpen(true), 600);
        } else {
          showToast(`发现隐藏小心心 (${nextHearts.length}/5) · ${label}`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handleSelectRole = (nextRole: LoftSenderRole) => {
    setRole(nextRole);
    setStoredRole(nextRole);
  };

  const handleToggleRole = () => {
    const next: LoftSenderRole = role === 'lsq' ? 'duck' : 'lsq';
    handleSelectRole(next);
    showToast(next === 'lsq' ? '已切换身份：🐰 陆诗晴' : '已切换身份：🐥 小鸭子嘎嘎');
  };

  const handleChangeRoomCode = (raw: string) => {
    const normalized = normalizeRoomCode(raw);
    setRoomCode(normalized);
    setStoredRoomCode(normalized);
    showToast(`已切换小屋暗号：${normalized}`);
  };

  const handleEnterDoor = () => {
    try {
      window.sessionStorage.setItem(DOOR_SESSION_KEY, '1');
    } catch {
      // ignore storage failure
    }
    setDoorOpen(false);
  };

  const handleSelectTreat = async (itemId: LoftTreatId) => {
    soundEngine.playTreatPlace();
    const meta = LOVE_CONFIG.loft.treats.find((t) => t.id === itemId);
    const res = await publishLoftEvent({ kind: 'feed', itemId, sender: role }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    setWalkCommand({
      x: meta?.defaultSlot === 2 ? 64 : 44,
      y: 77,
      seq: Date.now(),
      reason: 'eat',
      customSpeech: meta?.duckReaction ?? '哇，谢谢放进来的好吃的嘎！',
    });
  };

  const handleSelectAccessory = async (accessoryId: LoftAccessoryId) => {
    const res = await publishLoftEvent({ kind: 'dress', accessoryId, sender: role }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    const acc = LOVE_CONFIG.loft.accessories.find((a) => a.id === accessoryId);
    showToast(
      accessoryId === 'none'
        ? '已帮小鸭恢复原生呆毛啦'
        : `已给嘎嘎戴上 ${acc?.emoji ?? ''} ${acc?.label ?? ''}`
    );
  };

  const handleSelectWeather = async (weather: LoftWeather) => {
    const res = await publishLoftEvent({ kind: 'weather', weather, sender: role }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    if (weather === 'sunny') {
      soundEngine.playMagicChime();
      setWalkCommand({
        x: 50,
        y: 76,
        seq: Date.now(),
        reason: 'eat',
        customSpeech: '好耶！！窗外真的放晴啦，今日最佳天气是陆诗晴的笑脸！',
      });
    }
  };

  const handleToggleLamp = async () => {
    soundEngine.playLampClick();
    const currentIdx = LAMP_ORDER.indexOf(worldState.lampMode);
    const nextMode = LAMP_ORDER[(currentIdx + 1) % LAMP_ORDER.length];
    const res = await publishLoftEvent({ kind: 'lamp', mode: nextMode, sender: role }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    handleFindHeart('heart-loft-lamp', '书桌暖黄小台灯');
  };

  const handleSelectNudge = async (nudgeId: LoftNudgeId) => {
    const res = await publishLoftEvent({ kind: 'poke', nudgeId, sender: role }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    triggerNudgeVisual(res.event.id, nudgeId, role);
  };

  const handlePostNote = async (text: string, mood: LoftMood, sticker?: string) => {
    const res = await publishLoftEvent({ kind: 'note', sender: role, text, mood, sticker }, roomCode);
    setEvents(res.events);
    setSyncStatus(res.status);
    markLoftRead(roomCode, Date.now());
  };

  const handleTearCalendar = async (nextCount: number) => {
    const res = await publishLoftEvent(
      { kind: 'calendar', sender: role, tornCount: nextCount },
      roomCode
    );
    setEvents(res.events);
    setSyncStatus(res.status);
  };

  const handleRugTap = (e: React.MouseEvent<HTMLDivElement>) => {
    setActiveTray('none');
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setRugRipple({ id: Date.now(), x: xPct, y: yPct });
    window.setTimeout(() => setRugRipple(null), 650);
    setWalkCommand({
      x: Math.min(68, Math.max(32, xPct)),
      y: Math.min(81, Math.max(74, yPct)),
      seq: Date.now(),
      reason: 'rug',
    });
  };

  const handleTossBall = () => {
    if (ballTimerRef.current) window.clearTimeout(ballTimerRef.current);
    soundEngine.playBallBounce();
    const targetX = Math.round(35 + Math.random() * 30);
    const targetY = Math.round(75 + Math.random() * 6);
    setToyBall({ id: Date.now(), x: targetX, y: targetY });
    addLocalCandies(1);
    setWalkCommand({
      x: targetX,
      y: targetY,
      seq: Date.now(),
      reason: 'ball',
    });
    ballTimerRef.current = window.setTimeout(() => setToyBall(null), 2100);
  };

  const handleSubmitScore = async (gameId: LoftGameId, score: number, rankLabel: string) => {
    const res = await publishLoftEvent(
      { kind: 'game_score', sender: role, gameId, score, rankLabel },
      roomCode
    );
    setEvents(res.events);
    setSyncStatus(res.status);
  };

  const handlePublishDoodle = async (title: string, strokes: CompactStroke[]) => {
    const res = await publishLoftEvent(
      { kind: 'doodle', sender: role, title, strokes },
      roomCode
    );
    setEvents(res.events);
    setSyncStatus(res.status);
    handleFindHeart('heart-loft-doodle', '阁楼墙上手绘挂画');
  };

  const handleBuyDecor = async (decorId: LoftDecorId, cost: number) => {
    if (worldState.unlockedDecors.includes(decorId)) return;
    if (worldState.starCandies < cost) {
      showToast('星星糖还不够哦，先去游乐场赚一点吧 🎮');
      return;
    }
    const res = await publishLoftEvent(
      { kind: 'decor_buy', sender: role, decorId, cost },
      roomCode
    );
    setEvents(res.events);
    setSyncStatus(res.status);
    const meta = LOVE_CONFIG.loft.decorCatalog.find((d) => d.id === decorId);
    showToast(`已解锁并摆上「${meta?.name ?? '新装饰'}」✨`);
    setWalkCommand({
      x: 50,
      y: 76,
      seq: Date.now(),
      reason: 'eat',
      customSpeech: meta?.duckReaction ?? '新装饰好漂亮嘎！',
    });
  };

  const handleToggleDecor = async (decorId: LoftDecorId, placed: boolean) => {
    const res = await publishLoftEvent(
      { kind: 'decor_toggle', sender: role, decorId, placed },
      roomCode
    );
    setEvents(res.events);
    setSyncStatus(res.status);
    const meta = LOVE_CONFIG.loft.decorCatalog.find((d) => d.id === decorId);
    showToast(placed ? `已将「${meta?.name ?? '装饰'}」摆回小窝` : `已暂时收起「${meta?.name ?? '装饰'}」`);
  };

  const handleCycleVinylTrack = () => {
    const track = soundEngine.cycleTrack();
    setMusicOn(true);
    showToast(`🎵 黑胶切换：《${track.label}》`);
  };

  const handleInspectTreat = (
    _treat: LoftActiveTreat,
    coords: { x: number; y: number },
    reaction: string
  ) => {
    soundEngine.playSoftQuack();
    setWalkCommand({
      x: Math.min(68, Math.max(34, coords.x)),
      y: Math.min(80, Math.max(74, coords.y - 1)),
      seq: Date.now(),
      reason: 'eat',
      customSpeech: reaction,
    });
  };

  const handleToggleMusic = () => {
    const next = soundEngine.toggle();
    setMusicOn(next);
    if (next) {
      showToast('已开启温柔八音盒与细雨声');
    }
  };

  const handleClaimCoupon = (couponId: string) => {
    setPersisted((prev) => {
      if (prev.claimedCoupons.includes(couponId)) return prev;
      const next: PersistedState = {
        ...prev,
        claimedCoupons: [...prev.claimedCoupons, couponId],
      };
      savePersistedState(next);
      return next;
    });
  };

  const handleClaimAllCoupons = (couponIds: string[]) => {
    setPersisted((prev) => {
      const merged = Array.from(new Set([...prev.claimedCoupons, ...couponIds]));
      if (merged.length === prev.claimedCoupons.length) return prev;
      const next: PersistedState = { ...prev, claimedCoupons: merged };
      savePersistedState(next);
      return next;
    });
  };

  const handleRecordPull = () => {
    setPersisted((prev) => {
      const next: PersistedState = { ...prev, gachaPullCount: prev.gachaPullCount + 1 };
      savePersistedState(next);
      return next;
    });
  };

  const handleUnlockGacha = (itemId: number) => {
    setPersisted((prev) => {
      if (prev.unlockedGachaIds.includes(itemId)) return prev;
      const next: PersistedState = {
        ...prev,
        unlockedGachaIds: [...prev.unlockedGachaIds, itemId],
      };
      savePersistedState(next);
      return next;
    });
  };

  const previewNotes = worldState.notes.slice(-2);

  return (
    <div className="storybook-viewport">
      <div className="storybook-frame" ref={frameRef}>
        <div className="paper-grain-overlay" aria-hidden="true" />
        <TouchSparkles containerRef={frameRef} />

        {/* 全局轻提示 Toast */}
        <AnimatePresence>
          {globalToast && (
            <motion.div
              key={globalToast.id}
              className="easter-toast"
              initial={{ opacity: 0, y: -12, x: '-50%', scale: 0.94 }}
              animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
              exit={{ opacity: 0, y: -10, x: '-50%', scale: 0.95 }}
            >
              <HandDrawnHeartIcon size={14} />
              <span>{globalToast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 主场景：会呼吸的双人实时阁楼小窝 */}
        {!starfieldOpen ? (
          <main className="loft-main-room" onClick={() => setActiveTray('none')}>
            <div className="loft-stage-canvas" ref={stageRef}>
              <img
                src="./assets/images/bg-duck-loft.webp"
                alt="鸭鸭的雨夜阁楼手绘水彩背景"
                className="loft-bg-img"
              />

              {/* 台灯亮度与晴天暖意环境光罩 */}
              <div
                className={`loft-ambient-tint is-${worldState.lampMode} ${
                  worldState.weather === 'sunny' ? 'is-sunny-room' : ''
                }`}
                aria-hidden="true"
              />
              <div className={`loft-lamp-glow-cone is-${worldState.lampMode}`} aria-hidden="true" />

              {/* 1. 可手绘擦雾与切换天气的拱形大窗 */}
              <FoggyWindowLayer
                weather={worldState.weather}
                onSelectWeather={(w) => void handleSelectWeather(w)}
                onFogRevealed={() => handleFindHeart('heart-loft-window', '擦开窗雾气')}
              />

              {/* 2. 书桌台灯切换开关 */}
              <button
                type="button"
                className="loft-hotspot-lamp"
                onClick={(e) => {
                  e.stopPropagation();
                  void handleToggleLamp();
                }}
                aria-label={`点击调节台灯亮度，当前：${LAMP_LABELS[worldState.lampMode]}`}
              >
                <span className="loft-hotspot-tag">💡 {LAMP_LABELS[worldState.lampMode]}</span>
              </button>

              {/* 3. 书桌红心火漆信封 & 认错日历入口 */}
              <button
                type="button"
                className="loft-hotspot-envelope"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playPageFlip();
                  setLetterInitialTab('letter');
                  setLetterOpen(true);
                  handleFindHeart('heart-loft-letter', '书桌上的红心信封');
                }}
                aria-label="打开书桌上的信封与认错日历"
              >
                <span className="loft-envelope-spark">💌 桌上的信</span>
              </button>

              {/* 4. 墙壁软木板实时便签预览入口 */}
              <button
                type="button"
                className="loft-hotspot-corkboard"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playSoftClick();
                  setCorkboardOpen(true);
                  handleFindHeart('heart-loft-cork', '墙壁双人软木板');
                }}
                aria-label="打开墙壁软木板查看双人实时纸条"
              >
                {previewNotes.length > 0 ? (
                  previewNotes.map((n, idx) => (
                    <span
                      key={n.id}
                      className={`loft-mini-pin-note ${idx % 2 === 1 ? 'is-sakura' : ''}`}
                    >
                      {n.sender === 'lsq' ? '🐰' : '🐥'} {n.text}
                    </span>
                  ))
                ) : (
                  <span className="loft-mini-pin-note">📌 贴小纸条</span>
                )}
                {unreadNotes > 0 && <span className="loft-cork-badge">新 {unreadNotes}</span>}
              </button>

              {/* 4.5 墙面双人涂鸦实景小画框 */}
              <button
                type="button"
                className={`loft-wall-doodle-frame ${
                  worldState.latestDoodle ? 'has-art' : 'is-empty'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playSoftClick();
                  setArcadeInitialTab('doodle');
                  setArcadeOpen(true);
                }}
                aria-label="打开墙面双人画板"
              >
                {worldState.latestDoodle ? (
                  <>
                    <DoodlePreviewSvg
                      strokes={worldState.latestDoodle.strokes}
                      className="loft-wall-doodle-svg"
                    />
                    <span className="loft-wall-doodle-tag">🎨 墙上挂画</span>
                  </>
                ) : (
                  <span className="loft-wall-doodle-empty">🎨 画一幅挂这</span>
                )}
              </button>

              {/* 5. 右手边矮柜糖果罐 & 特权券百宝箱入口 */}
              <button
                type="button"
                className="loft-hotspot-treasure"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playSoftClick();
                  setTreasureOpen(true);
                  handleFindHeart('heart-loft-treasure', '矮柜糖果罐宝盒');
                }}
                aria-label="打开矮柜糖果罐与特权券百宝箱"
              >
                <span className="loft-treasure-pill">🍬 糖果罐 & 券</span>
              </button>

              {/* 6. 地面圆地毯自由走动区 */}
              <div
                className="loft-rug-walk-zone"
                onClick={handleRugTap}
                title="轻点地毯，小鸭嘎嘎会摇摇晃晃走过来"
                aria-label="小窝地毯区域，点击可以让小鸭走过来"
              />

              <AnimatePresence>
                {rugRipple && (
                  <motion.span
                    key={rugRipple.id}
                    className="loft-rug-ripple"
                    style={{ left: `${rugRipple.x}%`, top: `${rugRipple.y}%` }}
                    initial={{ scale: 0.4, opacity: 0.9 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    aria-hidden="true"
                  />
                )}
              </AnimatePresence>

              {/* 6.5 星星糖解锁的 6 件互动实景装修家具 */}
              <RoomDecorLayer
                placedDecors={worldState.placedDecors}
                musicOn={musicOn}
                onCycleVinylTrack={handleCycleVinylTrack}
                onInteractDecor={(_decorId, reaction) => {
                  setWalkCommand({
                    x: 52,
                    y: 76,
                    seq: Date.now(),
                    reason: 'eat',
                    customSpeech: reaction,
                  });
                }}
              />

              {/* 7. 双人实时投喂物品陈列 */}
              <RoomItemsLayer
                items={worldState.activeItems}
                onInspectTreat={handleInspectTreat}
              />

              {/* 7.5 抛出的彩色毛线球 */}
              <AnimatePresence>
                {toyBall && (
                  <motion.div
                    key={toyBall.id}
                    className="loft-toy-ball"
                    style={{ left: `${toyBall.x}%`, top: `${toyBall.y}%` }}
                    initial={{ y: -90, scale: 0.65, opacity: 0.85, rotate: -60 }}
                    animate={{ y: [0, -24, 0, -10, 0], scale: 1, opacity: 1, rotate: 180 }}
                    exit={{ scale: 0.3, opacity: 0, x: 26, y: -18 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    aria-hidden="true"
                  >
                    🧶
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 8. 活体小鸭子嘎嘎 */}
              <LivingDuckling
                weather={worldState.weather}
                accessory={worldState.accessory}
                walkCommand={walkCommand}
                onPetDuck={() => {
                  addLocalCandies(2);
                  showToast('摸摸嘎嘎小脑袋，收获 +2 颗星星糖 ✨');
                }}
              />

              {/* 9. 阁楼飘浮可戳爆烦心小泡泡 */}
              <WorryBubblesLayer
                onPopBubble={(text, combo) => {
                  setLocalPopBonus((n) => n + 1);
                  handleFindHeart('heart-loft-bubble', `戳破了「${text}」`);
                  if (combo >= 3) {
                    setWalkCommand({
                      x: 50,
                      y: 75,
                      seq: Date.now(),
                      reason: 'eat',
                      customSpeech: `哇！连戳 ${combo} 个坏情绪泡泡，小鸭给你鼓掌嘎！`,
                    });
                  }
                }}
              />
            </div>

            {/* 顶部身份状态栏 + 实时动态条 */}
            <LoftTopHud
              role={role}
              syncStatus={syncStatus}
              worldState={worldState}
              musicOn={musicOn}
              foundHeartsCount={persisted.foundHearts.length}
              onReplayDoor={() => setDoorOpen(true)}
              onToggleRole={handleToggleRole}
              onToggleMusic={handleToggleMusic}
              onOpenDecorShop={() => setDecorShopOpen(true)}
              onOpenSecretLetter={() => {
                if (persisted.foundHearts.length >= 5) {
                  setSecretLetterOpen(true);
                } else {
                  showToast(
                    `已收集 ${persisted.foundHearts.length}/5 颗隐藏小心心，摸摸屋里物件就能集齐哦`
                  );
                }
              }}
            />

            {/* 底部五合一操作 Dock & 滑出托盘 */}
            <LoftActionDock
              activeTray={activeTray}
              currentAccessory={worldState.accessory}
              unreadNotes={unreadNotes}
              starCandies={worldState.starCandies}
              canAffordDecor={canAffordDecor}
              onChangeTray={setActiveTray}
              onSelectTreat={(id) => void handleSelectTreat(id)}
              onSelectAccessory={(id) => void handleSelectAccessory(id)}
              onSelectNudge={(id) => void handleSelectNudge(id)}
              onTossBall={handleTossBall}
              onOpenDecorShop={() => setDecorShopOpen(true)}
              onOpenArcade={() => {
                setArcadeInitialTab('catch_duck');
                setArcadeOpen(true);
              }}
              onOpenCorkboard={() => setCorkboardOpen(true)}
              onOpenTreasure={() => setTreasureOpen(true)}
            />
          </main>
        ) : (
          <SecretStarfield
            onBack={() => setStarfieldOpen(false)}
            onBackToStart={() => setStarfieldOpen(false)}
          />
        )}

        {/* 推门进屋欢迎卡 */}
        <AnimatePresence>
          {doorOpen && (
            <LoftDoorIntro
              role={role}
              roomCode={roomCode}
              isReturning={isReturning}
              onSelectRole={handleSelectRole}
              onEnter={handleEnterDoor}
            />
          )}
        </AnimatePresence>

        {/* 双人实时软木板便签墙 */}
        <CorkboardModal
          open={corkboardOpen}
          role={role}
          roomCode={roomCode}
          notes={worldState.notes}
          syncStatus={syncStatus}
          onClose={() => setCorkboardOpen(false)}
          onChangeRole={handleSelectRole}
          onChangeRoomCode={handleChangeRoomCode}
          onRefreshSync={refreshCloud}
          onPostNote={handlePostNote}
        />

        {/* 书桌手写信 & 认错手撕日历 */}
        <LoftLetterSheet
          open={letterOpen}
          initialTab={letterInitialTab}
          tornCalendarCount={worldState.tornCalendarCount}
          onClose={() => setLetterOpen(false)}
          onTearCalendar={(cnt) => void handleTearCalendar(cnt)}
          onSendInlineReply={(txt) => handlePostNote(txt, 'partly', '💌')}
          onOpenCorkboard={() => setCorkboardOpen(true)}
        />

        {/* 矮柜百宝箱（特权券 + 糖果罐 + 屋顶星空） */}
        <LoftTreasureModal
          open={treasureOpen}
          claimedCoupons={persisted.claimedCoupons}
          gachaPullCount={persisted.gachaPullCount}
          unlockedGachaIds={persisted.unlockedGachaIds}
          onClose={() => setTreasureOpen(false)}
          onClaimCoupon={handleClaimCoupon}
          onClaimAllCoupons={handleClaimAllCoupons}
          onRecordPull={handleRecordPull}
          onUnlockGachaItem={handleUnlockGacha}
          onOpenStarfield={() => setStarfieldOpen(true)}
        />

        {/* 鸭鸭游乐场（抓笨蛋鸭 + 接奶茶雨 + 双人实时画板） */}
        <LoftArcadeModal
          open={arcadeOpen}
          initialTab={arcadeInitialTab}
          starCandies={worldState.starCandies}
          bestScores={worldState.bestScores}
          doodles={worldState.doodles}
          onClose={() => setArcadeOpen(false)}
          onOpenDecorShop={() => setDecorShopOpen(true)}
          onSubmitScore={handleSubmitScore}
          onPublishDoodle={handlePublishDoodle}
        />

        {/* 🏠 星星糖装修小铺 */}
        <LoftDecorShopModal
          open={decorShopOpen}
          starCandies={worldState.starCandies}
          unlockedDecors={worldState.unlockedDecors}
          placedDecors={worldState.placedDecors}
          onClose={() => setDecorShopOpen(false)}
          onBuyDecor={handleBuyDecor}
          onToggleDecor={handleToggleDecor}
          onGoArcade={() => {
            setArcadeInitialTab('catch_duck');
            setArcadeOpen(true);
          }}
        />

        {/* 远程“戳TA”全屏治愈动画演出 */}
        <RemoteNudgeOverlay nudge={activeNudge} onDismiss={() => setActiveNudge(null)} />

        {/* 集齐 5 颗隐藏爱心解锁的《额外隐藏情书》 */}
        <SecretLoveLetterModal open={secretLetterOpen} onClose={() => setSecretLetterOpen(false)} />
      </div>
    </div>
  );
};

export default App;

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { LoftAccessoryId, LoftWeather } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

export interface WalkCommand {
  x: number;
  y: number;
  seq: number;
  reason?: 'rug' | 'eat' | 'ball';
  customSpeech?: string;
}

interface LivingDucklingProps {
  weather: LoftWeather;
  accessory: LoftAccessoryId;
  walkCommand: WalkCommand | null;
  onQuackSpeak?: (line: string) => void;
  onPetDuck?: () => void;
}

type DuckPose = 'front' | 'walk' | 'pout' | 'write' | 'shy' | 'joy' | 'hug' | 'sign';

/**
 * 小鸭子头顶水彩风手绘 SVG 实时头饰
 */
const DuckAccessorySvg: React.FC<{ accessory: LoftAccessoryId; pose: DuckPose }> = ({
  accessory,
  pose,
}) => {
  if (accessory === 'none' || pose === 'sign') return null;

  // 微调小侧身/背影时的锚点偏移
  const offsetClass =
    pose === 'walk' ? 'is-side-offset' : pose === 'pout' ? 'is-back-offset' : 'is-front-offset';

  return (
    <div className={`loft-duck-accessory ${offsetClass}`} aria-hidden="true">
      {accessory === 'daisy' && (
        <svg viewBox="0 0 44 36" fill="none">
          <g fill="#FFF9F2" stroke="#59473F" strokeWidth="1.5">
            <ellipse cx="22" cy="9" rx="4" ry="6" />
            <ellipse cx="22" cy="25" rx="4" ry="6" />
            <ellipse cx="14" cy="17" rx="6" ry="4" />
            <ellipse cx="30" cy="17" rx="6" ry="4" />
            <ellipse cx="16.5" cy="11.5" rx="3.8" ry="5" transform="rotate(-45 16.5 11.5)" />
            <ellipse cx="27.5" cy="11.5" rx="3.8" ry="5" transform="rotate(45 27.5 11.5)" />
          </g>
          <circle cx="22" cy="17" r="4.6" fill="#FFE49B" stroke="#59473F" strokeWidth="1.5" />
        </svg>
      )}
      {accessory === 'crown' && (
        <svg viewBox="0 0 48 34" fill="none">
          <path
            d="M8 28L5 11L16 18L24 6L32 18L43 11L40 28H8Z"
            fill="#FFE49B"
            stroke="#59473F"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="21" r="2.6" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.2" />
        </svg>
      )}
      {accessory === 'ribbon' && (
        <svg viewBox="0 0 48 32" fill="none">
          <path
            d="M24 16L9 7C6 12 6 20 9 25L24 16Z"
            fill="#FFB8C6"
            stroke="#59473F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M24 16L39 7C42 12 42 20 39 25L24 16Z"
            fill="#FFB8C6"
            stroke="#59473F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="16" r="4.5" fill="#FFE49B" stroke="#59473F" strokeWidth="1.8" />
        </svg>
      )}
      {accessory === 'bandaid' && (
        <svg viewBox="0 0 44 28" fill="none">
          <rect
            x="8"
            y="8"
            width="28"
            height="12"
            rx="6"
            transform="rotate(-12 22 14)"
            fill="#F9DFC4"
            stroke="#59473F"
            strokeWidth="1.7"
          />
          <circle cx="19" cy="14" r="1.1" fill="#A67652" />
          <circle cx="25" cy="13" r="1.1" fill="#A67652" />
        </svg>
      )}
      {accessory === 'glasses' && pose !== 'pout' && (
        <svg viewBox="0 0 64 26" fill="none" className="is-glasses">
          <circle cx="21" cy="13" r="9.5" fill="#FFF9F2" fillOpacity="0.22" stroke="#59473F" strokeWidth="2.1" />
          <circle cx="43" cy="13" r="9.5" fill="#FFF9F2" fillOpacity="0.22" stroke="#59473F" strokeWidth="2.1" />
          <path d="M30.5 13H33.5" stroke="#59473F" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )}
      {accessory === 'halo' && (
        <svg viewBox="0 0 54 22" fill="none">
          <ellipse
            cx="27"
            cy="11"
            rx="19"
            ry="5.5"
            stroke="#F5C451"
            strokeWidth="3.6"
            fill="none"
          />
          <ellipse cx="27" cy="11" rx="19" ry="5.5" stroke="#FFF9E6" strokeWidth="1.2" fill="none" />
        </svg>
      )}
      {accessory === 'sunglasses' && pose !== 'pout' && (
        <svg viewBox="0 0 68 26" fill="none" className="is-glasses">
          <rect x="7" y="4" width="23" height="15" rx="6" fill="#463732" stroke="#2D221E" strokeWidth="2" />
          <rect x="38" y="4" width="23" height="15" rx="6" fill="#463732" stroke="#2D221E" strokeWidth="2" />
          <path d="M30 9H38" stroke="#2D221E" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M12 8L18 14M43 8L49 14" stroke="#FFF9F2" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      )}
      {accessory === 'headphones' && (
        <svg viewBox="0 0 68 38" fill="none" className="is-headphones">
          <path
            d="M11 28C11 12 21 4 34 4C47 4 57 12 57 28"
            stroke="#FFB8C6"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M11 28C11 12 21 4 34 4C47 4 57 12 57 28"
            stroke="#59473F"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect x="5" y="21" width="10" height="15" rx="5" fill="#FFE49B" stroke="#59473F" strokeWidth="1.8" />
          <rect x="53" y="21" width="10" height="15" rx="5" fill="#FFE49B" stroke="#59473F" strokeWidth="1.8" />
        </svg>
      )}
      {accessory === 'grad_cap' && (
        <svg viewBox="0 0 62 34" fill="none">
          <path d="M31 4L56 14L31 23L6 14L31 4Z" fill="#59473F" stroke="#3D2E28" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M17 18V26C17 29 45 29 45 26V18" fill="#6F594F" stroke="#3D2E28" strokeWidth="1.6" />
          <path d="M49 17V29" stroke="#F5C451" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="49" cy="30" r="2.6" fill="#FFE49B" />
        </svg>
      )}
    </div>
  );
};

/**
 * 活体小鸭子「嘎嘎」：
 * - 在阁楼圆地毯与书桌前自主溜达、面壁思过、趴桌写检讨
 * - 响应点击地毯/投喂物立刻走过去互动
 * - 支持轻戳扁嘴「嘎嘎！」、连续戳 5 次举起认错木牌、长按求抱抱
 */
export const LivingDuckling: React.FC<LivingDucklingProps> = ({
  weather,
  accessory,
  walkCommand,
  onQuackSpeak,
  onPetDuck,
}) => {
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 50, y: 76 });
  const [facingRight, setFacingRight] = useState(false);
  const [pose, setPose] = useState<DuckPose>('front');
  const [speech, setSpeech] = useState<string | null>('嘎嘎！点击地毯或抛个毛线球陪我玩吧～');
  const [heartsBurst, setHeartsBurst] = useState(false);

  const tapCountRef = useRef(0);
  const tapResetTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didLongPressRef = useRef(false);
  const didPetRubRef = useRef(false);
  const rubStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastPetRewardRef = useRef(0);
  const poseResetRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const userInteractingUntilRef = useRef(0);

  const showSpeech = (text: string, duration = 3400) => {
    setSpeech(text);
    onQuackSpeak?.(text);
    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeech(null), duration);
  };

  const resetPoseSoon = (delay = 2200) => {
    if (poseResetRef.current) window.clearTimeout(poseResetRef.current);
    poseResetRef.current = window.setTimeout(() => {
      setPose('front');
      setHeartsBurst(false);
    }, delay);
  };

  // 响应点击地毯或放置投喂物的走动指令
  useEffect(() => {
    if (!walkCommand) return;
    userInteractingUntilRef.current = Date.now() + 5500;

    setFacingRight(walkCommand.x > pos.x);
    setPose('walk');
    setPos({
      x: Math.min(68, Math.max(32, walkCommand.x)),
      y: Math.min(82, Math.max(74, walkCommand.y)),
    });

    if (walkCommand.customSpeech) {
      showSpeech(walkCommand.customSpeech, 3400);
    } else if (walkCommand.reason === 'rug') {
      soundEngine.playWingFlap();
      showSpeech('啪嗒啪嗒～跑过来找你啦！', 2400);
    } else if (walkCommand.reason === 'ball') {
      soundEngine.playSoftQuack();
      showSpeech('小毛球别跑嘎！！小鸭追到啦～', 2800);
    }

    const arriveTimer = window.setTimeout(() => {
      setPose(walkCommand.reason === 'eat' || walkCommand.reason === 'ball' ? 'joy' : 'front');
      if (walkCommand.reason === 'eat' || walkCommand.reason === 'ball') {
        resetPoseSoon(2400);
      }
    }, 950);

    return () => window.clearTimeout(arriveTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walkCommand?.seq]);

  // 自主行为循环：在地毯溜达、偶尔面壁思过或趴桌写检讨
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      if (Date.now() < userInteractingUntilRef.current) return;

      const roll = Math.random();
      if (roll < 0.45) {
        const nextX = 33 + Math.random() * 34;
        const nextY = 74 + Math.random() * 7;
        setFacingRight(nextX > pos.x);
        setPose('walk');
        setPos({ x: nextX, y: nextY });
        window.setTimeout(() => setPose('front'), 950);
      } else if (roll < 0.65 && weather === 'rainy') {
        setFacingRight(false);
        setPose('walk');
        setPos({ x: 33, y: 77 });
        window.setTimeout(() => {
          setPose('pout');
          const lines = LOVE_CONFIG.loft.duckMonologues.pouting;
          showSpeech(lines[Math.floor(Math.random() * lines.length)], 3800);
        }, 900);
      } else if (roll < 0.8) {
        setFacingRight(false);
        setPose('write');
        setPos({ x: 36, y: 74 });
        const lines = LOVE_CONFIG.loft.duckMonologues.writing;
        showSpeech(lines[Math.floor(Math.random() * lines.length)], 3600);
      } else {
        setPose('front');
        const pool =
          weather === 'sunny'
            ? LOVE_CONFIG.loft.duckMonologues.sunny
            : weather === 'starry'
            ? LOVE_CONFIG.loft.duckMonologues.starry
            : LOVE_CONFIG.loft.duckMonologues.idle;
        showSpeech(pool[Math.floor(Math.random() * pool.length)], 3800);
      }
    }, 6800);

    return () => {
      window.clearInterval(timer);
      if (poseResetRef.current) window.clearTimeout(poseResetRef.current);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    };
  }, [pos.x, weather]);

  const spriteSrc = (() => {
    switch (pose) {
      case 'walk':
        return './assets/images/duck-side.png';
      case 'pout':
        return './assets/images/duck-back.png';
      case 'write':
        return './assets/images/duck-flustered.png';
      case 'shy':
        return './assets/images/duck-face-shy.png';
      case 'joy':
        return './assets/images/duck-face-joy.png';
      case 'hug':
        return './assets/images/duck-hug-want.png';
      case 'sign':
        return './assets/images/duck-sign-full.png';
      case 'front':
      default:
        return './assets/images/duck-front.png';
    }
  })();

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    didLongPressRef.current = false;
    didPetRubRef.current = false;
    rubStartRef.current = { x: e.clientX, y: e.clientY };
    userInteractingUntilRef.current = Date.now() + 5000;
    holdTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      soundEngine.playPopHeart();
      setPose('hug');
      setHeartsBurst(true);
      showSpeech(LOVE_CONFIG.easterEggs.duckLongPressHugLine, 3500);
      resetPoseSoon(3500);
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!rubStartRef.current || didPetRubRef.current) return;
    const dx = e.clientX - rubStartRef.current.x;
    const dy = e.clientY - rubStartRef.current.y;
    if (dx * dx + dy * dy >= 1100) {
      didPetRubRef.current = true;
      if (holdTimerRef.current) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      soundEngine.playWingFlap();
      setPose('joy');
      setHeartsBurst(true);
      showSpeech('呼噜呼噜～被诗晴摸摸小脑袋好舒服嘎 ♥', 3200);
      resetPoseSoon(2600);
      const now = Date.now();
      if (now - lastPetRewardRef.current > 2500) {
        lastPetRewardRef.current = now;
        onPetDuck?.();
      }
    }
  };

  const handlePointerEnd = () => {
    rubStartRef.current = null;
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleTapDuck = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (didLongPressRef.current || didPetRubRef.current) return;

    userInteractingUntilRef.current = Date.now() + 5200;
    tapCountRef.current += 1;
    if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
    tapResetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2400);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      soundEngine.playSoftBoing();
      setPose('sign');
      showSpeech(LOVE_CONFIG.easterEggs.duckPokeFiveTimesLine, 3600);
      resetPoseSoon(3600);
      return;
    }

    soundEngine.playSoftQuack();
    setPose(tapCountRef.current % 2 === 0 ? 'joy' : 'shy');
    const phrases = LOVE_CONFIG.easterEggs.duckBillPhrases;
    showSpeech(phrases[Math.floor(Math.random() * phrases.length)], 3000);
    resetPoseSoon(2200);
  };

  return (
    <div
      className="loft-duck-walker"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      onClick={(e) => e.stopPropagation()}
    >
      <AnimatePresence>
        {speech && (
          <motion.div
            key={speech}
            className={`loft-duck-speech ${
              pos.x < 38 ? 'is-shift-right' : pos.x > 62 ? 'is-shift-left' : ''
            }`}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.92 }}
            transition={{ duration: 0.24 }}
          >
            {speech}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {heartsBurst && (
          <motion.div
            className="loft-duck-hug-hearts"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: -14 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          >
            <span>💗</span>
            <span>💕</span>
            <span>💗</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className={`loft-duck-btn ${pose === 'sign' ? 'is-sign-pose' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        onClick={handleTapDuck}
        animate={
          pose === 'walk'
            ? { rotate: [-2.5, 2.5, -2.5], y: [0, -4, 0] }
            : { y: [0, -2.5, 0] }
        }
        transition={
          pose === 'walk'
            ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
        }
        whileTap={{ scaleX: 1.07, scaleY: 0.93 }}
        aria-label="点击小鸭子嘎嘎听它说话，长按求抱抱"
      >
        <span className="loft-duck-shadow" aria-hidden="true" />
        <div
          className="loft-duck-sprite-box"
          style={{
            transform: pose === 'walk' && facingRight ? 'scaleX(-1)' : undefined,
          }}
        >
          <DuckAccessorySvg accessory={accessory} pose={pose} />
          <img
            src={spriteSrc}
            alt="小鸭子嘎嘎"
            className="loft-duck-img"
            draggable={false}
          />
          {pose === 'sign' && (
            <span className="loft-sign-text-overlay" aria-hidden="true">
              {LOVE_CONFIG.act1.culpritSignText}
            </span>
          )}
        </div>
      </motion.button>
    </div>
  );
};

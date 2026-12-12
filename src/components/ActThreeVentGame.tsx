import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import {
  AfroHairSvg,
  CozyScarfSvg,
  FlippedUmbrellaSvg,
  TinyHelmetSvg,
} from './StorybookProps';
import { HandDrawnHeartIcon } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

type WeatherSkill = 'idle' | 'rain' | 'storm' | 'lightning' | 'snow' | 'tornado';

interface ActThreeVentGameProps {
  foundHearts: string[];
  onFindHeart: (heartId: string, label: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const SKILLS: Array<{ id: Exclude<WeatherSkill, 'idle'>; icon: string; label: string; mm: number }> = [
  { id: 'rain', icon: '🌧️', label: '小雨攻击', mm: 6.5 },
  { id: 'storm', icon: '⛈️', label: '超级暴雨', mm: 24.0 },
  { id: 'lightning', icon: '⚡', label: '生气闪电', mm: 12.0 },
  { id: 'snow', icon: '❄️', label: '冷静一下', mm: 9.5 },
  { id: 'tornado', icon: '🌪️', label: '龙卷风套餐', mm: 31.5 },
];

export const ActThreeVentGame: React.FC<ActThreeVentGameProps> = ({
  foundHearts,
  onFindHeart,
  onBack,
  onNext,
}) => {
  const [skill, setSkill] = useState<WeatherSkill>('idle');
  const [skillTriggerKey, setSkillTriggerKey] = useState(0);
  const [rainfallMm, setRainfallMm] = useState(0);
  const [hitCount, setHitCount] = useState(0);
  const [bubble, setBubble] = useState<string>('小头盔戴好啦！还在生气就往我这里下雨吧～');
  const [showUmbrellaEgg, setShowUmbrellaEgg] = useState(false);
  const [eggSeenOnce, setEggSeenOnce] = useState(false);
  const [flashLight, setFlashLight] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const revertTimerRef = useRef<number | null>(null);
  const bubbleIdxRef = useRef(0);

  const act3HeartId = 'heart-act3-vent';
  const isHeartFound = foundHearts.includes(act3HeartId);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
      if (revertTimerRef.current) window.clearTimeout(revertTimerRef.current);
    };
  }, []);

  const castSkill = (nextSkill: Exclude<WeatherSkill, 'idle'>, addMm: number, customLine?: string) => {
    soundEngine.playWeatherEffect(nextSkill);
    setSkill(nextSkill);
    setSkillTriggerKey((k) => k + 1);
    setRainfallMm((prev) => Number((prev + addMm).toFixed(1)));

    if (nextSkill === 'lightning') {
      setFlashLight(true);
      window.setTimeout(() => setFlashLight(false), 380);
    }

    const lines = LOVE_CONFIG.act3.skillBubbles;
    const chosen = customLine || lines[bubbleIdxRef.current % lines.length];
    bubbleIdxRef.current += 1;
    setBubble(chosen);

    if (revertTimerRef.current) window.clearTimeout(revertTimerRef.current);
    revertTimerRef.current = window.setTimeout(() => {
      setSkill('idle');
    }, 2600);

    setHitCount((prev) => {
      const next = prev + 1;
      if (next === LOVE_CONFIG.act3.easterEggTriggerClicks && !eggSeenOnce) {
        setEggSeenOnce(true);
        window.setTimeout(() => {
          soundEngine.playMagicChime();
          setShowUmbrellaEgg(true);
        }, 720);
      }
      return next;
    });
  };

  // 长按乌云连续下暴雨
  const startCloudHold = () => {
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    holdTimerRef.current = window.setInterval(() => {
      castSkill('storm', 14.5, '哇啊啊！连环乌云暴雨来袭，小猪努力扛住！');
    }, 650);
  };

  const stopCloudHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  return (
    <main className={`act-shell act3-theme ${skill === 'snow' ? 'is-chilly' : ''}`}>
      <AnimatePresence>
        {flashLight && (
          <motion.div
            className="lightning-flash-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.95, 0.25, 0.85, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>

      <div className="act-inner-scroll">
        <header className="act-topbar">
          <button type="button" className="act-back-pill" onClick={onBack}>
            ← 审判庭
          </button>
          <span className="act-chapter-tag">第三幕 · 女朋友专属解气中心</span>
          <span className="act-topbar-spacer" />
        </header>

        <div className="vent-header-block">
          <h1 className="act-hand-title">{LOVE_CONFIG.act3.title}</h1>
          <p className="vent-sub">{LOVE_CONFIG.act3.subtitle}</p>
        </div>

        {/* 趣味累计降雨量仪表条 */}
        <div className="rainfall-meter-bar">
          <div className="rainfall-stat">
            <span className="rainfall-label">累计降雨量</span>
            <strong className="rainfall-num">{rainfallMm.toFixed(1)} mm</strong>
          </div>
          <div className="rainfall-divider" />
          <div className="rainfall-stat">
            <span className="rainfall-label">解气连击</span>
            <strong className="rainfall-num">{hitCount} 次</strong>
          </div>
          {/* 隐藏爱心 #3：悄悄藏在降雨量仪表条右侧角落 */}
          <button
            type="button"
            className={`hidden-heart-inline ${isHeartFound ? 'is-found' : ''}`}
            aria-label="收集第三颗隐藏小心心"
            title="解气仪表旁藏着一颗小心心"
            onClick={() => onFindHeart(act3HeartId, LOVE_CONFIG.easterEggs.hiddenHeartFoundNames[2])}
          >
            <HandDrawnHeartIcon size={15} filled={isHeartFound} />
          </button>
        </div>

        {/* 互动解气大舞台：上方可拖拽/长按大乌云 + 中间天气特效层 + 下方全副武装的小猪哼哼 */}
        <section className="vent-game-stage" ref={stageRef} aria-label="可操控的解气天气舞台">
          {/* 可拖动、点击、长按的气鼓鼓大乌云 */}
          <motion.div
            className="vent-draggable-cloud"
            drag="x"
            dragConstraints={stageRef}
            dragElastic={0.18}
            whileTap={{ scale: 0.94 }}
            onClick={() => castSkill('rain', 8.0)}
            onPointerDown={startCloudHold}
            onPointerUp={stopCloudHold}
            onPointerLeave={stopCloudHold}
            onPointerCancel={stopCloudHold}
            animate={
              skill === 'storm' || skill === 'lightning'
                ? { y: [0, -6, 2, -4, 0], scale: [1, 1.06, 0.98, 1] }
                : { y: [0, -5, 0] }
            }
            transition={{
              y: { duration: skill === 'idle' ? 3.8 : 0.4, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <img src="./assets/images/cloud-grumpy.png" alt="可以拖动和点击的气鼓鼓大乌云" className="vent-cloud-img" />
            <span className="cloud-drag-tip">点我 / 拖我 / 长按</span>
          </motion.div>

          {/* 5 种动态天气粒子画布层 */}
          <div className="vent-fx-layer" aria-hidden="true">
            {(skill === 'rain' || skill === 'storm') && (
              <div className={`vent-rain-curtain ${skill === 'storm' ? 'is-heavy' : ''}`}>
                {Array.from({ length: skill === 'storm' ? 24 : 12 }).map((_, i) => (
                  <span
                    key={`${skillTriggerKey}-${i}`}
                    className="vent-rain-streak"
                    style={{
                      left: `${6 + (i * 88) / (skill === 'storm' ? 24 : 12)}%`,
                      animationDelay: `${(i % 6) * 0.11}s`,
                      animationDuration: skill === 'storm' ? '0.45s' : '0.85s',
                    }}
                  />
                ))}
              </div>
            )}

            {skill === 'lightning' && (
              <motion.svg
                key={skillTriggerKey}
                className="vent-lightning-bolt"
                viewBox="0 0 80 150"
                fill="none"
                initial={{ opacity: 0, scaleY: 0.4 }}
                animate={{ opacity: [0, 1, 0.3, 1, 0], scaleY: 1 }}
                transition={{ duration: 0.55 }}
              >
                <path
                  d="M44 4L18 70H42L26 144L66 58H42L56 4H44Z"
                  fill="#FFE49B"
                  stroke="#E59E22"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </motion.svg>
            )}

            {skill === 'snow' && (
              <div className="vent-snow-curtain">
                {Array.from({ length: 16 }).map((_, i) => (
                  <motion.span
                    key={`${skillTriggerKey}-s-${i}`}
                    className="vent-snowflake"
                    style={{ left: `${5 + i * 6}%` }}
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 230, x: [0, i % 2 === 0 ? 12 : -12, 0], opacity: [0, 0.95, 0] }}
                    transition={{ duration: 1.8 + (i % 4) * 0.3, delay: (i % 5) * 0.14, repeat: Infinity }}
                  >
                    ❄
                  </motion.span>
                ))}
              </div>
            )}

            {skill === 'tornado' && (
              <motion.svg
                key={skillTriggerKey}
                className="vent-tornado-swirl"
                viewBox="0 0 180 170"
                fill="none"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: [0, 0.9, 0.85, 0], scale: [0.7, 1.05, 1], rotate: [0, 12, -12, 0] }}
                transition={{ duration: 1.8 }}
              >
                <path d="M22 24C60 12 135 12 158 28C136 44 52 44 38 58C72 68 134 66 138 82C110 96 58 96 60 112C82 120 116 118 114 134C96 144 76 146 86 160" stroke="#849BB5" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 6" opacity="0.72" />
              </motion.svg>
            )}
          </div>

          {/* 语音气泡 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${bubble}-${skillTriggerKey}`}
              className="vent-pig-bubble"
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              {bubble}
            </motion.div>
          </AnimatePresence>

          {/* 穿黄雨衣、戴小头盔做好准备的粉色小猪哼哼（5 种搞笑可爱状态） */}
          <div className="vent-pig-zone">
            <motion.div
              key={`pig-${skill}-${skillTriggerKey}`}
              className="vent-pig-actor"
              animate={
                skill === 'lightning'
                  ? { y: [0, -34, 4, -12, 0], rotate: [0, -6, 6, -3, 0] }
                  : skill === 'snow'
                  ? { x: [-2.5, 2.5, -2.5, 2.5, 0] }
                  : skill === 'tornado'
                  ? { rotate: [0, 720], y: [0, -48, -32, 0], scale: [1, 0.88, 1] }
                  : skill === 'storm'
                  ? { x: [0, -6, -3, -7, 0], rotate: [0, -5, -2, -4, 0] }
                  : { scaleY: [1, 1.018, 1] }
              }
              transition={
                skill === 'tornado'
                  ? { duration: 1.25, ease: 'easeInOut' }
                  : skill === 'snow'
                  ? { duration: 0.16, repeat: 12 }
                  : skill === 'lightning'
                  ? { duration: 0.55 }
                  : skill === 'storm'
                  ? { duration: 0.45, repeat: 4 }
                  : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              {/* 常态 / 小雨：戴好小头盔乖乖撑伞 */}
              {(skill === 'idle' || skill === 'rain') && (
                <div className="vent-pig-composite is-umbrella-ready">
                  <img src="./assets/images/pig-umbrella-shy.png" alt="戴好安全头盔撑小伞的小猪哼哼" className="vent-pig-img" />
                  <TinyHelmetSvg className="vent-prop-helmet" />
                </div>
              )}

              {/* 超级暴雨：雨伞吹翻，露出一脸懵圈水汪汪表情 */}
              {skill === 'storm' && (
                <div className="vent-pig-composite is-front-ready">
                  <FlippedUmbrellaSvg className="vent-prop-flipped-umbrella" />
                  <img src="./assets/images/pig-cover-nose-base.png" alt="雨伞被吹翻一脸懵圈的小猪哼哼" className="vent-pig-img is-front" />
                </div>
              )}

              {/* 生气闪电：吓得跳起 + 变成可爱爆炸头 */}
              {skill === 'lightning' && (
                <div className="vent-pig-composite is-front-ready">
                  <AfroHairSvg className="vent-prop-afro" />
                  <img src="./assets/images/pig-front.png" alt="被闪电吓出爆炸头的小猪哼哼" className="vent-pig-img is-front" />
                  <img src="./assets/images/pig-face-guilty.png" alt="" aria-hidden="true" className="pig-front-face-swap" />
                </div>
              )}

              {/* 冷静一下：裹上厚围巾冻得瑟瑟发抖 */}
              {skill === 'snow' && (
                <div className="vent-pig-composite is-front-ready">
                  <img src="./assets/images/pig-cover-nose-base.png" alt="裹着厚围巾冻得瑟瑟发抖的小猪哼哼" className="vent-pig-img is-front" />
                  <CozyScarfSvg className="vent-prop-scarf" />
                </div>
              )}

              {/* 龙卷风套餐：旋转两圈晕乎乎落在软软的云朵上 */}
              {skill === 'tornado' && (
                <div className="vent-pig-composite is-tornado-ready">
                  <img src="./assets/images/pig-front.png" alt="转两圈晕乎乎落在软云朵上的小猪哼哼" className="vent-pig-img is-front" />
                  <img src="./assets/images/pig-face-guilty.png" alt="" aria-hidden="true" className="pig-front-face-swap" />
                  <div className="vent-soft-landing-cloud" aria-hidden="true" />
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* 5 大天气技能操控键 */}
        <section className="vent-skills-bar" aria-label="选择天气技能">
          {SKILLS.map((s) => (
            <motion.button
              key={s.id}
              type="button"
              className={`vent-skill-btn ${skill === s.id ? 'is-firing' : ''}`}
              whileTap={{ scale: 0.9 }}
              onClick={() => castSkill(s.id, s.mm)}
            >
              <span className="skill-ico" aria-hidden="true">
                {s.icon}
              </span>
              <span className="skill-name">{s.label}</span>
            </motion.button>
          ))}
        </section>

        {/* 底部双按钮 */}
        <div className="vent-bottom-actions">
          <button
            type="button"
            className="storybook-ghost-btn"
            onClick={() => {
              soundEngine.playSoftBoing();
              castSkill('storm', 18, '好！再来一场！哼哼已经摆好防御姿势！');
            }}
          >
            还要再玩一会儿
          </button>
          <motion.button
            type="button"
            className="storybook-primary-btn is-compact-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              soundEngine.playPageFlip();
              onNext();
            }}
          >
            <span className="btn-shimmer" />
            <span>听听他想说什么 →</span>
          </motion.button>
        </div>
      </div>

      {/* 隐藏暖心彩蛋：累计点击达到 6 次，小猪递出第二把小雨伞 */}
      <AnimatePresence>
        {showUmbrellaEgg && (
          <motion.div
            className="vent-egg-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUmbrellaEgg(false)}
          >
            <motion.div
              className="vent-egg-card"
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="vent-egg-badge">解锁隐藏雨中彩蛋</span>
              <motion.img
                src="./assets/images/pig-umbrella-shy.png"
                alt="偷偷拿出第二把雨伞递向陆诗晴的小猪哼哼"
                className="vent-egg-pig"
                initial={{ scale: 0.85, y: 16 }}
                animate={{ scale: 1.06, y: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
              <p className="vent-egg-line-1">“{LOVE_CONFIG.act3.easterEggLine1}”</p>
              <p className="vent-egg-line-2">“{LOVE_CONFIG.act3.easterEggLine2}”</p>

              <div className="vent-egg-btns">
                <button
                  type="button"
                  className="storybook-ghost-btn"
                  onClick={() => setShowUmbrellaEgg(false)}
                >
                  还要再玩一会儿
                </button>
                <button
                  type="button"
                  className="storybook-primary-btn is-compact-btn"
                  onClick={() => {
                    setShowUmbrellaEgg(false);
                    soundEngine.playPageFlip();
                    onNext();
                  }}
                >
                  听听他想说什么 →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

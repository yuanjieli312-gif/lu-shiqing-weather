import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { BackwardsWrenchSvg, SweatDropSvg } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

interface LoadingPreludeProps {
  onComplete: () => void;
}

/**
 * 场景一 · 开场加载动画（约 4.7 秒，可随时跳过）
 * 1. 穿黄色雨衣的小猪「哼哼」蹲/跪在复古天气检测仪旁手忙脚乱修理，
 *    一只小猪蹄不小心把复古黄铜扳手拿反了，额头冒出两滴紧张小汗珠。
 * 2. 6 句检测文案依次切换，到「是我。」瞬间屏幕轻微震动，
 *    切换为极度心虚委屈、低头对着两只小猪蹄的小猪「哼哼」。
 */
export const LoadingPrelude: React.FC<LoadingPreludeProps> = ({ onComplete }) => {
  const lines = LOVE_CONFIG.act1.loadingLines;
  const [stepIndex, setStepIndex] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const isConfessionStep = stepIndex >= lines.length - 1; // "是我。"
  const progressPct = Math.min(100, Math.round(((stepIndex + 1) / lines.length) * 100));

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const quickTimer = window.setTimeout(() => {
        setStepIndex(lines.length - 1);
      }, 650);
      const endTimer = window.setTimeout(onComplete, 1650);
      return () => {
        window.clearTimeout(quickTimer);
        window.clearTimeout(endTimer);
      };
    }

    const scheduleMs = [0, 700, 1400, 2150, 2900, 3420];
    const timers: number[] = [];

    scheduleMs.forEach((ms, idx) => {
      if (idx === 0) return;
      timers.push(
        window.setTimeout(() => {
          setStepIndex(idx);
          if (idx === lines.length - 1) {
            setIsShaking(true);
            soundEngine.playSoftBoing();
            window.setTimeout(() => setIsShaking(false), 420);
          }
        }, ms)
      );
    });

    timers.push(
      window.setTimeout(() => {
        onComplete();
      }, 4720)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [lines.length, onComplete]);

  return (
    <motion.section
      className="prelude-scene"
      aria-label="陆诗晴专属气象卫星连接中"
      initial={{ opacity: 1 }}
      animate={
        isShaking
          ? {
              x: [0, -7, 7, -5, 4, -2, 0],
              y: [0, 2, -2, 2, -1, 0],
            }
          : { x: 0, y: 0 }
      }
      exit={{ opacity: 0, scale: 1.03, filter: 'blur(4px)' }}
      transition={{ duration: isShaking ? 0.38 : 0.65, ease: 'easeInOut' }}
    >
      <button
        type="button"
        className="prelude-skip-btn"
        onClick={() => {
          soundEngine.playSoftClick();
          onComplete();
        }}
      >
        <span>跳过动画</span>
        <span aria-hidden="true">→</span>
      </button>

      <div className="prelude-station-tag">SATELLITE · LSQ-01</div>

      <div className="prelude-stage">
        <div className="prelude-orbit-ring" />
        <div className="prelude-orbit-ring-inner" />

        {/* 修仪器时的手绘雷达信号波纹 */}
        {!isConfessionStep && (
          <svg
            className="prelude-signal-waves"
            width="46"
            height="46"
            viewBox="0 0 46 46"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M14 30C18 22 25 18 33 17"
              stroke="#849BB5"
              strokeWidth="1.8"
              strokeLinecap="round"
              animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.92, 1.06, 0.92] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            <motion.path
              d="M20 34C23 28 28 25 35 24"
              stroke="#F0C35E"
              strokeWidth="1.8"
              strokeLinecap="round"
              animate={{ opacity: [0.2, 0.95, 0.2], scale: [0.95, 1.08, 0.95] }}
              transition={{ duration: 0.9, delay: 0.25, repeat: Infinity }}
            />
          </svg>
        )}

        <AnimatePresence mode="wait">
          {!isConfessionStep ? (
            <motion.div
              key="pig-fixing"
              className="prelude-repair-diorama"
              initial={{ opacity: 1, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.22 }}
            >
              {/* 左侧：复古水彩黄铜气象检测仪 */}
              <motion.div
                className="prelude-detector-wrap"
                animate={{ rotate: [0, -0.8, 0.7, -0.4, 0] }}
                transition={{ duration: 0.68, repeat: Infinity, ease: 'easeInOut' }}
              >
                <img
                  src="./assets/images/vintage-weather-detector.png"
                  alt="冒烟的复古黄铜天气检测仪"
                  className="prelude-detector-img"
                />
              </motion.div>

              {/* 右侧：正向未镜像的粉色小猪「哼哼」（胸口红心与 LSQ 正向清晰、身后小卷尾自然翘起） */}
              <motion.div
                className="prelude-pig-repair-actor"
                animate={{
                  y: [0, -2, 0.5, -1.5, 0],
                  rotate: [-3, -6, -2.5, -5.5, -3],
                }}
                transition={{ duration: 0.72, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* 额头冒出两滴紧张小汗珠 */}
                <motion.div
                  className="prelude-sweat-cluster"
                  animate={{ y: [0, 3, 0], opacity: [0.85, 1, 0.75] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  <SweatDropSvg size={10} />
                  <SweatDropSvg size={7.5} className="sweat-second" />
                </motion.div>

                <img
                  src="./assets/images/pig-side.png"
                  alt="手忙脚乱修理复古气象检测仪的粉色小猪哼哼"
                  className="prelude-pig-side-img"
                />

                {/* 笨蛋彩蛋：小猪蹄紧握黄铜扳手 U 形开口端、把圆直长柄反着向左戳检测仪！ */}
                <motion.div
                  className="prelude-backwards-wrench"
                  animate={{ rotate: [12, -10, 9, -8, 12], x: [0, -3, 1, -2, 0] }}
                  transition={{ duration: 0.52, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <BackwardsWrenchSvg width={48} />
                </motion.div>
              </motion.div>

              <span className="prelude-wrench-caption">（扳手好像拿反了……）</span>
            </motion.div>
          ) : (
            <motion.div
              key="pig-confess"
              className="prelude-confess-actor"
              initial={{ opacity: 0, scale: 0.88, y: 12 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, 2.5, 0.5, 2.5],
              }}
              transition={{
                opacity: { duration: 0.22 },
                scale: { type: 'spring', stiffness: 320, damping: 20 },
                y: { duration: 0.95, repeat: Infinity, ease: 'easeInOut' },
              }}
            >
              <div className="pig-layered-body">
                <img
                  src="./assets/images/pig-front.png"
                  alt="极度心虚低头的粉色小猪哼哼"
                  className="prelude-pig-confess-img"
                />
                {/* 叠合心虚斜眼冒汗表情 */}
                <img
                  src="./assets/images/pig-face-guilty.png"
                  alt=""
                  aria-hidden="true"
                  className="pig-head-expression-overlay is-guilty"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="prelude-caption-box">
        <AnimatePresence mode="wait">
          <motion.p
            key={stepIndex}
            className={`prelude-caption-text ${isConfessionStep ? 'is-confession' : ''}`}
            initial={{ opacity: stepIndex === 0 ? 1 : 0, y: stepIndex === 0 ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            {lines[stepIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="prelude-progress-track" aria-hidden="true">
        <motion.div
          className="prelude-progress-fill"
          initial={{ width: '12%' }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        />
      </div>
    </motion.section>
  );
};

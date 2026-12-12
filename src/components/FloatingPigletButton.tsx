import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { soundEngine } from '../utils/soundEngine';

/**
 * 场景四 · 右下角悬浮粉色小猪「哼哼」头像按钮
 * - 使用与主角色 100% 统一画风的原创小猪透明立绘
 * - 自然生命力微动态：偶尔轻眨眼睛、轻抖耳朵，或从按钮下边缘俏皮探出头偷瞄一眼
 * - 点击弹出随机可爱对话气泡，随时召唤「哼哼」
 */
export const FloatingPigletButton: React.FC = () => {
  const [message, setMessage] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [earTwitch, setEarTwitch] = useState(false);
  const lastIndexRef = useRef<number>(-1);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // 偶尔自然眨眨眼睛（每 ~4.4 秒眨一次 150ms）
    const blinkInterval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 150);
    }, 4400);

    // 偶尔轻轻抖一下耳朵（每 ~7.5 秒）
    const twitchInterval = window.setInterval(() => {
      setEarTwitch(true);
      window.setTimeout(() => setEarTwitch(false), 520);
    }, 7500);

    // 偶尔俏皮地从按钮边缘往上探出小脑袋偷瞄一下（每 ~12 秒）
    const peekInterval = window.setInterval(() => {
      setIsPeeking(true);
      window.setTimeout(() => setIsPeeking(false), 2100);
    }, 12200);

    return () => {
      window.clearInterval(blinkInterval);
      window.clearInterval(twitchInterval);
      window.clearInterval(peekInterval);
    };
  }, []);

  const handleSummon = () => {
    soundEngine.playSoftOink();
    const list = LOVE_CONFIG.easterEggs.summonPigPhrases;
    let nextIdx = Math.floor(Math.random() * list.length);
    if (nextIdx === lastIndexRef.current) {
      nextIdx = (nextIdx + 1) % list.length;
    }
    lastIndexRef.current = nextIdx;
    setMessage(list[nextIdx]);
    setEarTwitch(true);
    window.setTimeout(() => setEarTwitch(false), 450);

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setMessage(null);
    }, 4400);
  };

  return (
    <div className="floating-summon-wrap">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            className="summon-bubble"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            onClick={() => setMessage(null)}
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="summon-fab-btn"
        aria-label="随时召唤小猪哼哼"
        title="点我随时召唤小猪哼哼"
        onClick={handleSummon}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.9, rotate: -5 }}
      >
        <motion.div
          className="summon-pig-inner"
          animate={
            isPeeking
              ? { y: [4, -4, -4, 4], rotate: [0, -3, 3, 0] }
              : earTwitch
              ? { rotate: [0, -6, 5, -3, 0], scale: [1, 1.05, 1] }
              : { y: [1, -1, 1], rotate: 0 }
          }
          transition={
            isPeeking
              ? { duration: 2.0, ease: 'easeInOut' }
              : earTwitch
              ? { duration: 0.45 }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <img
            src="./assets/images/pig-avatar.png"
            alt="穿黄色雨衣的粉色小猪哼哼头像"
            className="summon-pig-img"
          />
          {/* 自然瞬间眨眼眼睑叠层 */}
          {isBlinking && (
            <span className="summon-pig-blink" aria-hidden="true">
              <span className="pig-eyelid" />
              <span className="pig-eyelid" />
            </span>
          )}
        </motion.div>
      </motion.button>
    </div>
  );
};

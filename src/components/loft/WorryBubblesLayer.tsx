import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { soundEngine } from '../../utils/soundEngine';

interface WorryBubble {
  id: number;
  text: string;
  x: number;
  y: number;
  tint: 'pink' | 'blue' | 'lavender' | 'butter';
  driftDuration: number;
}

interface PoppedSpark {
  id: number;
  x: number;
  y: number;
}

interface WorryBubblesLayerProps {
  onPopBubble: (text: string, combo: number) => void;
}

const TINTS: Array<WorryBubble['tint']> = ['pink', 'blue', 'lavender', 'butter'];

/**
 * 阁楼飘浮烦心小泡泡层（中上部轻盈飘动，不挡底部 Dock 与顶部状态栏）
 */
export const WorryBubblesLayer: React.FC<WorryBubblesLayerProps> = ({ onPopBubble }) => {
  const nextIdRef = useRef(1);
  const comboRef = useRef(0);
  const comboTimerRef = useRef<number | null>(null);

  const createBubble = (indexHint?: number): WorryBubble => {
    const id = nextIdRef.current++;
    const texts = LOVE_CONFIG.loft.worryBubbleTexts;
    const text = texts[id % texts.length];
    const slotPositions = [
      { x: 52, y: 17 },
      { x: 42, y: 40 },
      { x: 58, y: 42 },
      { x: 38, y: 46 },
    ];
    const pos = slotPositions[(indexHint ?? id) % slotPositions.length];
    return {
      id,
      text,
      x: Math.min(66, Math.max(38, pos.x + (Math.random() - 0.5) * 4)),
      y: Math.min(47, Math.max(16, pos.y + (Math.random() - 0.5) * 3)),
      tint: TINTS[id % TINTS.length],
      driftDuration: 4.5 + (id % 3) * 0.9,
    };
  };

  const [bubbles, setBubbles] = useState<WorryBubble[]>(() => [
    createBubble(0),
    createBubble(1),
  ]);
  const [sparks, setSparks] = useState<PoppedSpark[]>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBubbles((prev) => {
        if (prev.length >= 2) return prev;
        return [...prev, createBubble()];
      });
    }, 5200);
    return () => {
      window.clearInterval(timer);
      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    };
  }, []);

  const handlePop = (bubble: WorryBubble) => {
    comboRef.current += 1;
    const combo = comboRef.current;
    if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
    comboTimerRef.current = window.setTimeout(() => {
      comboRef.current = 0;
    }, 3000);

    soundEngine.playCloudPop(combo);
    setBubbles((prev) => prev.filter((item) => item.id !== bubble.id));

    const sparkId = Date.now() + bubble.id;
    setSparks((prev) => [...prev.slice(-4), { id: sparkId, x: bubble.x, y: bubble.y }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== sparkId));
    }, 780);

    onPopBubble(bubble.text, combo);
  };

  return (
    <div className="loft-bubbles-layer" aria-label="可戳爆的烦心小泡泡">
      <AnimatePresence>
        {bubbles.map((bubble) => (
          <motion.button
            key={bubble.id}
            type="button"
            className={`loft-worry-bubble is-${bubble.tint}`}
            style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: 0.94,
              scale: 1,
              y: [0, -7, 0],
              x: [0, 3, 0],
            }}
            exit={{ opacity: 0, scale: 1.38 }}
            transition={{
              opacity: { duration: 0.35 },
              scale: { duration: 0.25 },
              y: { duration: bubble.driftDuration, repeat: Infinity, ease: 'easeInOut' },
              x: { duration: bubble.driftDuration * 1.15, repeat: Infinity, ease: 'easeInOut' },
            }}
            whileTap={{ scale: 1.18 }}
            onClick={(e) => {
              e.stopPropagation();
              handlePop(bubble);
            }}
            aria-label={`戳破烦心泡泡：${bubble.text}`}
          >
            <span className="loft-bubble-shine" aria-hidden="true" />
            <span className="loft-bubble-text">{bubble.text}</span>
          </motion.button>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {sparks.map((sp) => (
          <motion.div
            key={sp.id}
            className="loft-bubble-pop-spark"
            style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
            initial={{ opacity: 1, scale: 0.6, y: 0 }}
            animate={{ opacity: 0, scale: 1.3, y: -22 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            aria-hidden="true"
          >
            <span>💗 +1 暖意</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

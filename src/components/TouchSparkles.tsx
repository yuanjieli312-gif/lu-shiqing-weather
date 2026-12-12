import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SparkleParticle {
  id: number;
  x: number;
  y: number;
  kind: 'star' | 'heart';
  size: number;
  color: string;
  dx: number;
  dy: number;
}

interface TouchSparklesProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

const COLORS = ['#FFB8C6', '#FFE49B', '#D8CCFF', '#B8DFFF'];

/**
 * 鼠标滑动 / 手指轻划屏幕时撒落的克制手绘小星星与小心心粒子
 * 严格节流与上限控制，保持手机端丝滑不发热
 */
export const TouchSparkles: React.FC<TouchSparklesProps> = ({ containerRef }) => {
  const [particles, setParticles] = useState<SparkleParticle[]>([]);
  const lastSpawnRef = useRef(0);
  const idRef = useRef(1);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const el = containerRef.current;
    if (!el) return;

    const spawn = (clientX: number, clientY: number) => {
      const now = performance.now();
      if (now - lastSpawnRef.current < 130) return;
      lastSpawnRef.current = now;

      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const id = idRef.current++;
      const particle: SparkleParticle = {
        id,
        x,
        y,
        kind: Math.random() > 0.45 ? 'star' : 'heart',
        size: 10 + Math.random() * 6,
        color: COLORS[id % COLORS.length],
        dx: (Math.random() - 0.5) * 26,
        dy: -16 - Math.random() * 20,
      };

      setParticles((prev) => [...prev.slice(-11), particle]);
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 950);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.buttons > 0 || e.pointerType === 'touch') {
        spawn(e.clientX, e.clientY);
      }
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onPointerMove);
    };
  }, [containerRef]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 55,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0.9, scale: 0.4, x: p.x - p.size / 2, y: p.y - p.size / 2 }}
            animate={{
              opacity: 0,
              scale: 1.05,
              x: p.x - p.size / 2 + p.dx,
              y: p.y - p.size / 2 + p.dy,
              rotate: p.dx * 1.4,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{ position: 'absolute', left: 0, top: 0 }}
          >
            {p.kind === 'star' ? (
              <svg width={p.size} height={p.size} viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
                  fill={p.color}
                  stroke="#59473F"
                  strokeOpacity="0.28"
                  strokeWidth="0.7"
                />
              </svg>
            ) : (
              <svg width={p.size} height={p.size} viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 13.6C7.6 13.3 3 9.7 2.4 6.4C2 4.3 3.6 2.8 5.4 2.9C6.6 3 7.5 3.7 8 4.6C8.5 3.7 9.4 3 10.6 2.9C12.4 2.8 14 4.3 13.6 6.4C13 9.7 8.4 13.3 8 13.6Z"
                  fill={p.color}
                  stroke="#D66B84"
                  strokeOpacity="0.4"
                  strokeWidth="0.8"
                />
              </svg>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

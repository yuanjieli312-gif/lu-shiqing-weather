import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HandDrawnHeartIcon, SoftWatercolorCloudSvg } from './HandDrawnIcons';
import { LOVE_CONFIG } from '../config/loveConfig';
import { soundEngine } from '../utils/soundEngine';

interface DriftingCloudsProps {
  onCloudPopped: (message: string) => void;
}

interface CloudSlot {
  id: string;
  top: string;
  left: string;
  width: number;
  driftX: number;
  duration: number;
}

const CLOUD_SLOTS: CloudSlot[] = [
  { id: 'c1', top: '13%', left: '4%', width: 68, driftX: 16, duration: 9 },
  { id: 'c2', top: '21%', left: '76%', width: 72, driftX: -18, duration: 11 },
  { id: 'c3', top: '34%', left: '7%', width: 58, driftX: 12, duration: 10 },
];

/**
 * 背景缓慢飘动的手绘云朵：点击后轻盈化成一颗手绘爱心飘走
 */
export const DriftingClouds: React.FC<DriftingCloudsProps> = ({ onCloudPopped }) => {
  const [poppedIds, setPoppedIds] = useState<Record<string, boolean>>({});
  const [floatingHearts, setFloatingHearts] = useState<Array<{ key: number; top: string; left: string }>>([]);

  const handlePop = (slot: CloudSlot) => {
    if (poppedIds[slot.id]) return;
    soundEngine.playPopHeart();
    setPoppedIds((prev) => ({ ...prev, [slot.id]: true }));

    const key = Date.now() + Math.random();
    setFloatingHearts((prev) => [...prev, { key, top: slot.top, left: slot.left }]);

    const phrases = LOVE_CONFIG.easterEggs.cloudPopPhrases;
    const msg = phrases[Math.floor(Math.random() * phrases.length)];
    onCloudPopped(msg);

    window.setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.key !== key));
    }, 1500);

    // 6.5 秒后小云朵温柔重新飘回来，支持重复把玩
    window.setTimeout(() => {
      setPoppedIds((prev) => ({ ...prev, [slot.id]: false }));
    }, 6500);
  };

  return (
    <div className="drifting-clouds-layer">
      <AnimatePresence>
        {CLOUD_SLOTS.map(
          (slot) =>
            !poppedIds[slot.id] && (
              <motion.button
                key={slot.id}
                type="button"
                className="drifting-cloud-btn"
                aria-label="点击这朵漂浮的小云"
                style={{ top: slot.top, left: slot.left }}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{
                  opacity: 0.78,
                  scale: 1,
                  x: [0, slot.driftX, 0],
                  y: [0, -4, 0],
                }}
                exit={{ opacity: 0, scale: 1.25 }}
                transition={{
                  x: { duration: slot.duration, repeat: Infinity, ease: 'easeInOut' },
                  y: { duration: slot.duration * 0.7, repeat: Infinity, ease: 'easeInOut' },
                  opacity: { duration: 0.35 },
                  scale: { duration: 0.35 },
                }}
                whileTap={{ scale: 0.88 }}
                onClick={() => handlePop(slot)}
              >
                <SoftWatercolorCloudSvg width={slot.width} />
              </motion.button>
            )
        )}
      </AnimatePresence>

      {/* 云朵化作爱心缓缓上飘 */}
      <AnimatePresence>
        {floatingHearts.map((h) => (
          <motion.div
            key={h.key}
            style={{
              position: 'absolute',
              top: h.top,
              left: h.left,
              paddingLeft: 18,
              pointerEvents: 'none',
            }}
            initial={{ opacity: 0, scale: 0.5, y: 6 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.28, 1.1, 0.9], y: -56 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          >
            <HandDrawnHeartIcon size={28} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

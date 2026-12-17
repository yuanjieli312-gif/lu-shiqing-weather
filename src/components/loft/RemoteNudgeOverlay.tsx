import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LoftNudgeId, LoftSenderRole } from '../../services/loftSync';

export interface ActiveRemoteNudge {
  id: string;
  nudgeId: LoftNudgeId;
  sender: LoftSenderRole;
}

interface RemoteNudgeOverlayProps {
  nudge: ActiveRemoteNudge | null;
  onDismiss: () => void;
}

const HEART_ITEMS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: 6 + ((i * 6.2) % 88),
  delay: (i % 5) * 0.14,
  duration: 2.1 + (i % 4) * 0.3,
  size: 16 + (i % 3) * 6,
}));

/**
 * 双人实时远程“戳TA”全屏治愈演出层（3.2 秒非阻塞动效）
 */
export const RemoteNudgeOverlay: React.FC<RemoteNudgeOverlayProps> = ({ nudge, onDismiss }) => {
  const senderText = nudge?.sender === 'lsq' ? '陆诗晴' : '小鸭子嘎嘎';

  return (
    <AnimatePresence>
      {nudge && (
        <motion.div
          key={nudge.id}
          className={`loft-nudge-overlay is-${nudge.nudgeId}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onDismiss}
          role="status"
          aria-live="polite"
        >
          {nudge.nudgeId === 'hearts' && (
            <>
              <div className="loft-nudge-rain" aria-hidden="true">
                {HEART_ITEMS.map((h) => (
                  <motion.span
                    key={h.id}
                    className="loft-nudge-heart"
                    style={{ left: `${h.left}%`, fontSize: `${h.size}px` }}
                    initial={{ y: -30, opacity: 0 }}
                    animate={{ y: 780, opacity: [0, 1, 1, 0], rotate: [-12, 14, -8] }}
                    transition={{ duration: h.duration, delay: h.delay, ease: 'easeIn' }}
                  >
                    {h.id % 3 === 0 ? '✨' : h.id % 2 === 0 ? '💗' : '💕'}
                  </motion.span>
                ))}
              </div>
              <motion.div
                className="loft-nudge-banner"
                initial={{ scale: 0.85, y: 14 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <span className="loft-nudge-emoji">💗</span>
                <div>
                  <strong>{senderText}给你下了一场想念爱心雨！</strong>
                  <span>今天也要把全世界最甜的喜欢递给你</span>
                </div>
              </motion.div>
            </>
          )}

          {nudge.nudgeId === 'glass_hug' && (
            <motion.div
              className="loft-nudge-glass-card"
              initial={{ scale: 0.72, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            >
              <div className="loft-nudge-mist-halo">
                <img
                  src="./assets/images/duck-hug-want.png"
                  alt="贴着屏幕哈气比心的小鸭子嘎嘎"
                  className="loft-nudge-duck-img"
                />
                <span className="loft-nudge-breath-heart" aria-hidden="true">
                  ♥
                </span>
              </div>
              <strong>{senderText}让小鸭贴着玻璃给你哈气画心啦</strong>
              <span>“隔着屏幕也要紧紧抱一下我的小太阳～”</span>
            </motion.div>
          )}

          {nudge.nudgeId === 'doorbell' && (
            <div className="loft-nudge-doorbell-wrap">
              {[0, 1, 2].map((ring) => (
                <motion.span
                  key={ring}
                  className="loft-nudge-bell-ring"
                  initial={{ scale: 0.35, opacity: 0.85 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 1.5, delay: ring * 0.32, repeat: 1, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              ))}
              <motion.div
                className="loft-nudge-banner"
                initial={{ scale: 0.88, y: 12 }}
                animate={{ scale: 1, y: 0 }}
              >
                <span className="loft-nudge-emoji">🔔</span>
                <div>
                  <strong>叮咚！{senderText}轻敲了雨夜小窝门铃</strong>
                  <span>“在忙吗？记得来屋里看一看嘎嘎呀～”</span>
                </div>
              </motion.div>
            </div>
          )}

          {nudge.nudgeId === 'hug60' && (
            <motion.div
              className="loft-nudge-hug-card"
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
            >
              <motion.img
                src="./assets/images/duck-hug-want.png"
                alt="张开双翅给你60秒抱抱的小鸭子嘎嘎"
                className="loft-nudge-duck-img"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <strong>收到来自{senderText}的 60 秒超长抱抱 🫂</strong>
              <span>所有坏天气都被软绵绵地裹进怀里融化啦</span>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

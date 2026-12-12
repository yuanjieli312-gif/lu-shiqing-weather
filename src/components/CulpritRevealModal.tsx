import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { soundEngine } from '../utils/soundEngine';

interface CulpritRevealModalProps {
  open: boolean;
  onClose: () => void;
  onProceedToAct2: () => void;
}

type RevealPhase = 'ears' | 'peekLeft' | 'peekRight' | 'holdSign';

/**
 * 场景三 · 查看肇事者（电影级分阶段探头认错演出）
 * 1. 先从底部边缘悄悄露出两只三角形猪耳朵和黄雨帽顶
 * 2. 再探出眼睛，向左、向右偷偷观察两下
 * 3. 确认安全后慢慢完全升起，两只小猪蹄紧张抓着复古木牌，
 *    牌面文字安全区正中清晰显示「对不起，是我干的。」
 */
export const CulpritRevealModal: React.FC<CulpritRevealModalProps> = ({
  open,
  onClose,
  onProceedToAct2,
}) => {
  const [phase, setPhase] = useState<RevealPhase>('ears');

  useEffect(() => {
    if (!open) {
      setPhase('ears');
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPhase('holdSign');
      return;
    }

    setPhase('ears');
    const t1 = window.setTimeout(() => setPhase('peekLeft'), 360);
    const t2 = window.setTimeout(() => setPhase('peekRight'), 780);
    const t3 = window.setTimeout(() => {
      setPhase('holdSign');
      soundEngine.playSoftOink();
    }, 1220);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [open]);

  const isSignShown = phase === 'holdSign';

  const actorAnimate =
    phase === 'ears'
      ? { y: 278, x: 0, rotate: 0, opacity: 1 }
      : phase === 'peekLeft'
      ? { y: 196, x: -12, rotate: -3.8, opacity: 1 }
      : phase === 'peekRight'
      ? { y: 192, x: 12, rotate: 3.8, opacity: 1 }
      : { y: 0, x: 0, rotate: 0, opacity: 1 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="culprit-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
        >
          <div className="culprit-stage" onClick={(e) => e.stopPropagation()}>
            {/* 探头过程中的小声心虚气泡 */}
            <AnimatePresence mode="wait">
              {!isSignShown ? (
                <motion.div
                  key="peeking-hint"
                  className="culprit-whisper-tag"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {phase === 'ears'
                    ? '（悄悄露出两只小猪耳朵……）'
                    : '（左右偷偷瞄一眼，陆诗晴还在生气吗……）'}
                </motion.div>
              ) : (
                <motion.div
                  key="apology-whisper"
                  className="culprit-whisper-tag"
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  {LOVE_CONFIG.act1.culpritWhisper}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 裁剪视窗：让小猪真正在底部边缘下面一步步探出头来 */}
            <div className="culprit-peek-window">
              <motion.div
                className="culprit-pig-container"
                initial={{ y: 340, x: 0, rotate: 0, opacity: 0.2 }}
                animate={actorAnimate}
                exit={{ y: 340, opacity: 0 }}
                transition={
                  isSignShown
                    ? { type: 'spring', stiffness: 185, damping: 22, mass: 0.95 }
                    : { duration: 0.36, ease: 'easeInOut' }
                }
              >
                <img
                  src="./assets/images/pig-sign-full.png"
                  alt="探出脑袋、两只小猪蹄紧张举起认错木牌的粉色小猪哼哼"
                  className="culprit-pig-img"
                />

                {/* 木牌中心独立渲染安全区（严格避开左右两只抓木牌的小猪蹄） */}
                <div className="culprit-pig-sign-safezone">
                  <motion.p
                    className="culprit-pig-sign-text"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: isSignShown ? 1 : 0, scale: isSignShown ? 1 : 0.92 }}
                    transition={{ delay: isSignShown ? 0.16 : 0, duration: 0.35 }}
                  >
                    对不起，
                    <br />
                    是我干的。
                  </motion.p>
                </div>
              </motion.div>
            </div>
          </div>

          <motion.div
            className="culprit-actions-dock"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.25, duration: 0.35 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.button
              type="button"
              className="storybook-primary-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                soundEngine.playPageFlip();
                onProceedToAct2();
              }}
            >
              <span className="btn-shimmer" />
              <span>带去特别审判庭 →</span>
            </motion.button>
            <button
              type="button"
              className="culprit-secondary-link"
              onClick={() => {
                soundEngine.playSoftClick();
                onClose();
              }}
            >
              先退回气象台再看看哼哼
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

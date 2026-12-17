import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { HandDrawnHeartIcon } from './HandDrawnIcons';

interface SecretLoveLetterModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * 集齐页面中隐藏的 5 颗小心心后解锁的《额外偷偷藏起来的隐藏情书》
 */
export const SecretLoveLetterModal: React.FC<SecretLoveLetterModalProps> = ({ open, onClose }) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="secret-letter-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="secret-letter-card"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="secret-hearts-crown" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <HandDrawnHeartIcon key={i} size={16} />
              ))}
            </div>

            <span className="secret-unlock-tag">5/5 隐藏小心心全部集齐 · 解锁彩蛋</span>
            <h2 className="secret-letter-title">{LOVE_CONFIG.secretLetter.title}</h2>

            <div className="secret-letter-body">
              {LOVE_CONFIG.secretLetter.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="secret-letter-footer">
              <img
                src="./assets/images/duck-hug-want.png"
                alt="张开翅膀求抱抱的小鸭子嘎嘎"
                className="secret-letter-duck"
              />
              <span className="secret-letter-sign">{LOVE_CONFIG.secretLetter.sign}</span>
            </div>

            <button
              type="button"
              className="storybook-primary-btn is-compact-btn"
              onClick={onClose}
            >
              偷偷收进心里 ♥
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

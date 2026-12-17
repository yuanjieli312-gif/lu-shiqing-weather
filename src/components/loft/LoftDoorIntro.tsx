import React from 'react';
import { motion } from 'framer-motion';
import { LoftSenderRole } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

interface LoftDoorIntroProps {
  role: LoftSenderRole;
  roomCode: string;
  isReturning: boolean;
  onSelectRole: (role: LoftSenderRole) => void;
  onEnter: () => void;
}

/**
 * 推门进屋迎宾浮层（首次访问或点左上角小门重看时显示）
 * - 直接把「我是陆诗晴 🐰 / 我是小鸭子 🐥」身份切换放在门口，零门槛进入双人实时共居小窝
 */
export const LoftDoorIntro: React.FC<LoftDoorIntroProps> = ({
  role,
  roomCode,
  isReturning,
  onSelectRole,
  onEnter,
}) => {
  const handleEnter = () => {
    soundEngine.playDoorbell();
    onEnter();
  };

  return (
    <motion.div
      className="loft-door-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.42 }}
      role="dialog"
      aria-modal="true"
      aria-label="鸭鸭的雨夜小窝迎宾门牌"
    >
      {/* 门口飘落小雨丝装饰 */}
      <div className="loft-door-rain" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="loft-door-drop"
            style={{
              left: `${5 + ((i * 7.1) % 90)}%`,
              animationDuration: `${1.4 + (i % 4) * 0.25}s`,
              animationDelay: `${(i % 5) * 0.18}s`,
            }}
          />
        ))}
      </div>

      <motion.div
        className="loft-door-card"
        initial={{ opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 250, damping: 22 }}
      >
        <div className="loft-door-bell-tag">
          <span className="loft-sync-dot is-online" aria-hidden="true" />
          <span>双人实时共居小屋 · 暗号 {roomCode}</span>
        </div>

        <motion.div
          className="loft-door-avatar-wrap"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <img
            src="./assets/images/duck-avatar.png"
            alt="小鸭子嘎嘎探出小脑袋迎接你"
            className="loft-door-avatar"
          />
          <span className="loft-door-heart-badge" aria-hidden="true">
            ♥
          </span>
        </motion.div>

        <h1 className="loft-door-title">鸭鸭的雨夜小窝</h1>
        <p className="loft-door-subtitle">
          {isReturning
            ? '欢迎回来！小鸭嘎嘎一直在屋里等你推门进来～'
            : '陆诗晴 & 小鸭嘎嘎的治愈小天地\n你放进屋的每样东西，对方手机都会实时看到 ✨'}
        </p>

        <div className="loft-door-role-box">
          <span className="loft-door-role-hint">先选一下今天是谁来推门：</span>
          <div className="loft-door-role-pills" role="tablist" aria-label="选择身份">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'lsq'}
              className={`loft-door-role-btn ${role === 'lsq' ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.playSoftClick();
                onSelectRole('lsq');
              }}
            >
              <span aria-hidden="true">🐰</span>
              <span>我是陆诗晴</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'duck'}
              className={`loft-door-role-btn ${role === 'duck' ? 'is-active' : ''}`}
              onClick={() => {
                soundEngine.playSoftQuack();
                onSelectRole('duck');
              }}
            >
              <span aria-hidden="true">🐥</span>
              <span>我是小鸭子</span>
            </button>
          </div>
        </div>

        <motion.button
          type="button"
          className="loft-door-enter-btn"
          onClick={handleEnter}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
        >
          <span>🔔 推门进屋</span>
        </motion.button>

        <p className="loft-door-tip">
          {role === 'lsq'
            ? '进屋后可以擦窗雾、投喂小鸭、戳破烦心泡泡、贴便利贴～'
            : '进屋后放热饮、调台灯、贴便签，诗晴上线立刻就能看见！'}
        </p>
      </motion.div>
    </motion.div>
  );
};

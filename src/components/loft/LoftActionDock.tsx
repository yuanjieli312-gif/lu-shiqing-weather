import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import {
  LoftAccessoryId,
  LoftNudgeId,
  LoftSenderRole,
  LoftSyncStatus,
  LoftTreatId,
  LoftWorldState,
} from '../../services/loftSync';
import { MusicNoteIcon } from '../HandDrawnIcons';
import { soundEngine } from '../../utils/soundEngine';

export type ActiveTray = 'none' | 'feed' | 'dress' | 'nudge';

interface LoftTopHudProps {
  role: LoftSenderRole;
  syncStatus: LoftSyncStatus;
  worldState: LoftWorldState;
  musicOn: boolean;
  foundHeartsCount: number;
  onReplayDoor: () => void;
  onToggleRole: () => void;
  onToggleMusic: () => void;
  onOpenDecorShop: () => void;
  onOpenSecretLetter: () => void;
}

export const LoftTopHud: React.FC<LoftTopHudProps> = ({
  role,
  syncStatus,
  worldState,
  musicOn,
  foundHeartsCount,
  onReplayDoor,
  onToggleRole,
  onToggleMusic,
  onOpenDecorShop,
  onOpenSecretLetter,
}) => {
  return (
    <header className="loft-top-hud">
      <div className="loft-hud-row">
        <div className="loft-hud-left">
          <button
            type="button"
            className="loft-hud-icon-btn"
            onClick={() => {
              soundEngine.playSoftClick();
              onReplayDoor();
            }}
            title="回到小窝门牌切换身份"
            aria-label="打开小窝门牌"
          >
            🚪
          </button>

          <button
            type="button"
            className="loft-role-pill"
            onClick={() => {
              soundEngine.playSoftClick();
              onToggleRole();
            }}
            title="点击快速切换当前身份（陆诗晴 / 小鸭子）"
          >
            <span
              className={`loft-sync-dot ${syncStatus.connected ? 'is-online' : 'is-offline'}`}
              aria-hidden="true"
            />
            <span>{role === 'lsq' ? '🐰 陆诗晴' : '🐥 小鸭子'}</span>
            <span className="loft-role-swap">切换</span>
          </button>
        </div>

        <div className="loft-hud-right">
          <div className="loft-warmth-pill" title={worldState.warmthLevelLabel}>
            <span aria-hidden="true">♥</span>
            <span>{worldState.warmthScore}</span>
          </div>

          <button
            type="button"
            className="loft-candy-hud-btn"
            onClick={() => {
              soundEngine.playSoftClick();
              onOpenDecorShop();
            }}
            title="打开星星糖装修小铺"
            aria-label={`星星糖 ${worldState.starCandies} 颗，打开装修小铺`}
          >
            <span aria-hidden="true">✨</span>
            <span>{worldState.starCandies}</span>
          </button>

          {foundHeartsCount >= 5 && (
            <button
              type="button"
              className="loft-hearts-pill"
              onClick={() => {
                soundEngine.playSoftClick();
                onOpenSecretLetter();
              }}
              aria-label="打开隐藏情书"
            >
              💗
            </button>
          )}

          <button
            type="button"
            className={`loft-hud-icon-btn ${musicOn ? 'is-active' : ''}`}
            onClick={onToggleMusic}
            title={musicOn ? '关闭温柔八音盒与细雨声' : '开启温柔八音盒与细雨声'}
            aria-label={musicOn ? '关闭音乐' : '开启音乐'}
          >
            <MusicNoteIcon size={16} muted={!musicOn} />
          </button>
        </div>
      </div>

      <motion.div
        key={worldState.lastActivity}
        className="loft-activity-ticker"
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <span className="loft-ticker-dot" aria-hidden="true">
          ✦
        </span>
        <span className="loft-ticker-text">{worldState.lastActivity}</span>
      </motion.div>
    </header>
  );
};

interface LoftActionDockProps {
  activeTray: ActiveTray;
  currentAccessory: LoftAccessoryId;
  unreadNotes: number;
  starCandies: number;
  canAffordDecor: boolean;
  onChangeTray: (tray: ActiveTray) => void;
  onSelectTreat: (treatId: LoftTreatId) => void;
  onSelectAccessory: (accessoryId: LoftAccessoryId) => void;
  onSelectNudge: (nudgeId: LoftNudgeId) => void;
  onTossBall: () => void;
  onOpenDecorShop: () => void;
  onOpenArcade: () => void;
  onOpenCorkboard: () => void;
  onOpenTreasure: () => void;
}

const TREAT_EMOJIS: Record<LoftTreatId, string> = {
  milktea: '🧋',
  cake: '🍰',
  milk: '🥛',
  flower: '🌼',
  pillow: '🛋️',
  candle: '🕯️',
};

/**
 * 小屋底部漂浮毛玻璃操控台 + 快捷「抛球逗鸭 / 远程戳TA」浮动条
 */
export const LoftActionDock: React.FC<LoftActionDockProps> = ({
  activeTray,
  currentAccessory,
  unreadNotes,
  starCandies,
  canAffordDecor,
  onChangeTray,
  onSelectTreat,
  onSelectAccessory,
  onSelectNudge,
  onTossBall,
  onOpenDecorShop,
  onOpenArcade,
  onOpenCorkboard,
  onOpenTreasure,
}) => {
  const [nudgeCooldown, setNudgeCooldown] = useState(false);

  const toggleTray = (target: ActiveTray) => {
    soundEngine.playSoftClick();
    onChangeTray(activeTray === target ? 'none' : target);
  };

  const handleNudge = (id: LoftNudgeId) => {
    if (nudgeCooldown) return;
    setNudgeCooldown(true);
    onSelectNudge(id);
    onChangeTray('none');
    window.setTimeout(() => setNudgeCooldown(false), 1200);
  };

  return (
    <div className="loft-dock-shell" onClick={(e) => e.stopPropagation()}>
      <AnimatePresence>
        {activeTray !== 'none' && (
          <motion.div
            key={activeTray}
            className="loft-tray-popover"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="loft-tray-header">
              <span>
                {activeTray === 'feed' && '🧋 往小屋桌毯放一份心意（对方手机实时看见）'}
                {activeTray === 'dress' && `🎀 给嘎嘎换装（共 10 款头饰 · ✨ 星星糖 ${starCandies}）`}
                {activeTray === 'nudge' && '💗 给对方手机发送一个实时小心动'}
              </span>
              <button
                type="button"
                className="loft-tray-close"
                onClick={() => onChangeTray('none')}
                aria-label="收起托盘"
              >
                ✕
              </button>
            </div>

            {activeTray === 'feed' && (
              <div className="loft-tray-grid is-6">
                {LOVE_CONFIG.loft.treats.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    className="loft-tray-chip"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      onSelectTreat(item.id);
                      onChangeTray('none');
                    }}
                  >
                    <span className="loft-tray-emoji" aria-hidden="true">
                      {TREAT_EMOJIS[item.id]}
                    </span>
                    <span className="loft-tray-label">{item.shortLabel}</span>
                  </motion.button>
                ))}
              </div>
            )}

            {activeTray === 'dress' && (
              <div className="loft-tray-grid is-scroll">
                {LOVE_CONFIG.loft.accessories.map((acc) => {
                  const selected = currentAccessory === acc.id;
                  return (
                    <motion.button
                      key={acc.id}
                      type="button"
                      className={`loft-tray-chip ${selected ? 'is-selected' : ''}`}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => {
                        soundEngine.playPopHeart();
                        onSelectAccessory(acc.id);
                      }}
                    >
                      <span className="loft-tray-emoji" aria-hidden="true">
                        {acc.emoji}
                      </span>
                      <span className="loft-tray-label">{acc.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}

            {activeTray === 'nudge' && (
              <div className="loft-tray-nudge-grid">
                {LOVE_CONFIG.loft.nudges.map((nudge) => (
                  <motion.button
                    key={nudge.id}
                    type="button"
                    className="loft-tray-nudge-btn"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleNudge(nudge.id)}
                    disabled={nudgeCooldown}
                  >
                    <span className="loft-nudge-btn-emoji" aria-hidden="true">
                      {nudge.emoji}
                    </span>
                    <div className="loft-nudge-btn-copy">
                      <strong>{nudge.label}</strong>
                      <span>{nudge.desc}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dock 上方的 3 枚趣味快捷胶囊：🎾 抛球 / 🏠 装修小屋 / 💗 戳TA */}
      <div className="loft-room-quick-bar">
        <motion.button
          type="button"
          className="loft-quick-pill is-ball"
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            onChangeTray('none');
            onTossBall();
          }}
        >
          <span aria-hidden="true">🎾</span>
          <span>抛球</span>
        </motion.button>

        <motion.button
          type="button"
          className="loft-quick-pill is-decor"
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            soundEngine.playSoftClick();
            onChangeTray('none');
            onOpenDecorShop();
          }}
        >
          <span aria-hidden="true">🏠</span>
          <span>装修小屋</span>
          {canAffordDecor && <span className="loft-quick-dot" aria-hidden="true" />}
        </motion.button>

        <motion.button
          type="button"
          className={`loft-quick-pill is-nudge ${activeTray === 'nudge' ? 'is-active' : ''}`}
          whileTap={{ scale: 0.92 }}
          onClick={() => toggleTray('nudge')}
        >
          <span aria-hidden="true">💗</span>
          <span>戳TA</span>
        </motion.button>
      </div>

      <nav className="loft-bottom-dock" aria-label="小屋互动控制台">
        <button
          type="button"
          className={`loft-dock-btn ${activeTray === 'feed' ? 'is-active' : ''}`}
          onClick={() => toggleTray('feed')}
        >
          <span className="loft-dock-icon" aria-hidden="true">
            🧋
          </span>
          <span>投喂</span>
        </button>

        <button
          type="button"
          className={`loft-dock-btn ${activeTray === 'dress' ? 'is-active' : ''}`}
          onClick={() => toggleTray('dress')}
        >
          <span className="loft-dock-icon" aria-hidden="true">
            🎀
          </span>
          <span>装扮</span>
        </button>

        <button
          type="button"
          className="loft-dock-btn is-featured-arcade"
          onClick={() => {
            soundEngine.playSoftClick();
            onChangeTray('none');
            onOpenArcade();
          }}
        >
          <span className="loft-dock-icon" aria-hidden="true">
            🎮
          </span>
          <span>游乐场</span>
        </button>

        <button
          type="button"
          className="loft-dock-btn is-primary-note"
          onClick={() => {
            soundEngine.playSoftClick();
            onChangeTray('none');
            onOpenCorkboard();
          }}
        >
          <span className="loft-dock-icon" aria-hidden="true">
            📌
          </span>
          <span>纸条</span>
          {unreadNotes > 0 && (
            <span className="loft-dock-badge">{unreadNotes > 9 ? '9+' : unreadNotes}</span>
          )}
        </button>

        <button
          type="button"
          className="loft-dock-btn"
          onClick={() => {
            soundEngine.playSoftClick();
            onChangeTray('none');
            onOpenTreasure();
          }}
        >
          <span className="loft-dock-icon" aria-hidden="true">
            🎁
          </span>
          <span>宝盒</span>
        </button>
      </nav>
    </div>
  );
};

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { LoftDecorId } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';
import { DecorItemSvg } from './RoomDecorLayer';

interface LoftDecorShopModalProps {
  open: boolean;
  starCandies: number;
  unlockedDecors: LoftDecorId[];
  placedDecors: LoftDecorId[];
  onClose: () => void;
  onBuyDecor: (decorId: LoftDecorId, cost: number) => Promise<void>;
  onToggleDecor: (decorId: LoftDecorId, placed: boolean) => Promise<void>;
  onGoArcade: () => void;
}

/**
 * 🏠 星星糖装修小铺：
 * 用游乐场小游戏、摸头、抛球、画画攒到的星星糖，解锁并实时摆放 6 件会互动的阁楼家具
 */
export const LoftDecorShopModal: React.FC<LoftDecorShopModalProps> = ({
  open,
  starCandies,
  unlockedDecors,
  placedDecors,
  onClose,
  onBuyDecor,
  onToggleDecor,
  onGoArcade,
}) => {
  const catalog = LOVE_CONFIG.loft.decorCatalog;
  const unlockedCount = unlockedDecors.length;
  const pct = Math.round((unlockedCount / catalog.length) * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="loft-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.section
            className="loft-sheet loft-decor-shop-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="星星糖装修小铺"
          >
            <header className="loft-sheet-header">
              <div>
                <h2 className="decor-shop-title">🏠 星星糖装修小铺</h2>
                <span className="decor-shop-sub">解锁后双方手机实时同步摆上小屋</span>
              </div>
              <button type="button" className="loft-sheet-close" onClick={onClose} aria-label="关闭装修小铺">
                ✕
              </button>
            </header>

            <div className="decor-shop-balance-bar">
              <div className="decor-balance-left">
                <span className="decor-candy-pill">✨ 可用星星糖 {starCandies}</span>
                <span className="decor-progress-txt">
                  已解锁 {unlockedCount} / {catalog.length} 件
                </span>
              </div>
              <div className="decor-progress-track">
                <div className="decor-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="loft-sheet-body">
              <div className="decor-card-grid">
                {catalog.map((item) => {
                  const isUnlocked = unlockedDecors.includes(item.id);
                  const isPlaced = placedDecors.includes(item.id);
                  const canAfford = starCandies >= item.cost;
                  const missing = Math.max(0, item.cost - starCandies);

                  return (
                    <article
                      key={item.id}
                      className={`decor-shop-card ${isPlaced ? 'is-placed' : ''} ${
                        isUnlocked ? 'is-unlocked' : ''
                      }`}
                    >
                      <div className="decor-card-top">
                        <span className="decor-spot-badge">{item.spotLabel}</span>
                        {isUnlocked && (
                          <span className="decor-owned-badge">
                            {isPlaced ? '摆放中' : '已收纳'}
                          </span>
                        )}
                      </div>

                      <div className="decor-card-preview">
                        <DecorItemSvg id={item.id} musicOn={item.id === 'vinyl_player'} className="decor-preview-svg" />
                      </div>

                      <h3 className="decor-card-name">
                        {item.emoji} {item.name}
                      </h3>
                      <p className="decor-card-desc">{item.desc}</p>

                      {isUnlocked ? (
                        <button
                          type="button"
                          className={`decor-action-btn ${isPlaced ? 'is-store' : 'is-place'}`}
                          onClick={() => {
                            soundEngine.playSoftClick();
                            void onToggleDecor(item.id, !isPlaced);
                          }}
                        >
                          {isPlaced ? '收起先放着' : '摆回小窝 ✨'}
                        </button>
                      ) : canAfford ? (
                        <motion.button
                          type="button"
                          className="decor-action-btn is-buy"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => {
                            soundEngine.playDecorUnlock();
                            void onBuyDecor(item.id, item.cost);
                          }}
                        >
                          ✨ {item.cost} 糖解锁并摆放
                        </motion.button>
                      ) : (
                        <button
                          type="button"
                          className="decor-action-btn is-locked"
                          onClick={() => {
                            soundEngine.playSoftClick();
                            onClose();
                            onGoArcade();
                          }}
                        >
                          还差 {missing} 糖 · 去玩游戏 →
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            <footer className="decor-shop-footer">
              <span className="decor-earn-tip">
                赚糖指南：抓鸭/接奶茶最高 +25 · 画画挂墙 +10 · 摸头 +2 · 抛球 +1
              </span>
              <button
                type="button"
                className="decor-go-arcade-btn"
                onClick={() => {
                  soundEngine.playSoftClick();
                  onClose();
                  onGoArcade();
                }}
              >
                🎮 去游乐场赚星星糖
              </button>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

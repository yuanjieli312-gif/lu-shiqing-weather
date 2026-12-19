import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CompactStroke, LoftDoodleItem, LoftGameId } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';
import { CatchDuckGame } from './CatchDuckGame';
import { TreatRainGame } from './TreatRainGame';
import { CoopDoodlePad } from './CoopDoodlePad';

export type ArcadeTab = 'catch_duck' | 'treat_rain' | 'doodle';

interface LoftArcadeModalProps {
  open: boolean;
  initialTab?: ArcadeTab;
  starCandies: number;
  bestScores: Record<LoftGameId, { lsq: number; duck: number }>;
  doodles: LoftDoodleItem[];
  onClose: () => void;
  onOpenDecorShop: () => void;
  onSubmitScore: (gameId: LoftGameId, score: number, rankLabel: string) => Promise<void>;
  onPublishDoodle: (title: string, strokes: CompactStroke[]) => Promise<void>;
}

/**
 * 《鸭鸭的雨夜小窝》游乐场总弹窗：
 * - 🐥 抓捕逃跑的笨蛋鸭（30 秒九宫格连击挑战）
 * - 🧋 接住甜品雨（60fps Canvas 滑动接奶茶蛋糕）
 * - 🎨 双人实时画板（手绘小画挂上小屋墙面）
 */
export const LoftArcadeModal: React.FC<LoftArcadeModalProps> = ({
  open,
  initialTab = 'catch_duck',
  starCandies,
  bestScores,
  doodles,
  onClose,
  onOpenDecorShop,
  onSubmitScore,
  onPublishDoodle,
}) => {
  const [tab, setTab] = useState<ArcadeTab>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  const activePk =
    tab === 'catch_duck'
      ? bestScores.catch_duck
      : tab === 'treat_rain'
      ? bestScores.treat_rain
      : null;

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
            className="loft-sheet loft-arcade-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="鸭鸭游乐场"
          >
            <header className="loft-sheet-header">
              <div className="loft-sheet-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'catch_duck'}
                  className={`loft-sheet-tab ${tab === 'catch_duck' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('catch_duck');
                  }}
                >
                  🐥 抓笨蛋鸭
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'treat_rain'}
                  className={`loft-sheet-tab ${tab === 'treat_rain' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('treat_rain');
                  }}
                >
                  🧋 接奶茶雨
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'doodle'}
                  className={`loft-sheet-tab ${tab === 'doodle' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('doodle');
                  }}
                >
                  🎨 双人画板
                </button>
              </div>
              <button type="button" className="loft-sheet-close" onClick={onClose} aria-label="关闭游乐场">
                ✕
              </button>
            </header>

            <div className="arcade-pk-bar">
              {activePk ? (
                <div className="arcade-pk-scores">
                  <span>🐰 诗晴 {activePk.lsq}</span>
                  <span className="arcade-pk-vs">VS</span>
                  <span>🐥 小鸭 {activePk.duck}</span>
                </div>
              ) : (
                <div className="arcade-pk-scores">
                  <span>🎨 已挂 {doodles.length} 幅双人手绘</span>
                </div>
              )}
              <button
                type="button"
                className="arcade-candy-badge is-clickable"
                onClick={() => {
                  soundEngine.playSoftClick();
                  onClose();
                  onOpenDecorShop();
                }}
              >
                ✨ 星星糖 {starCandies} · 去装修
              </button>
            </div>

            <div className="loft-sheet-body">
              {tab === 'catch_duck' && (
                <CatchDuckGame
                  bestScores={bestScores.catch_duck}
                  onSubmitScore={(score, rank) => void onSubmitScore('catch_duck', score, rank)}
                />
              )}

              {tab === 'treat_rain' && (
                <TreatRainGame
                  bestScores={bestScores.treat_rain}
                  onSubmitScore={(score, rank) => void onSubmitScore('treat_rain', score, rank)}
                />
              )}

              {tab === 'doodle' && (
                <CoopDoodlePad doodles={doodles} onPublishDoodle={onPublishDoodle} />
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

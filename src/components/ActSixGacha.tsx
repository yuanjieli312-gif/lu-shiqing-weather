import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GachaItem, LOVE_CONFIG } from '../config/loveConfig';
import { FlowerBouquetSvg } from './StorybookProps';
import { HandDrawnFlowerIcon, HandDrawnHeartIcon } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

interface ActSixGachaProps {
  pullCount: number;
  onRecordPull: () => void;
  foundHearts: string[];
  onFindHeart: (heartId: string, label: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const CAPSULE_BALLS = [
  { id: 1, x: 24, y: 72, topColor: '#FFB8C6', botColor: '#FFF9F2' },
  { id: 2, x: 56, y: 80, topColor: '#FFE49B', botColor: '#FFF9F2' },
  { id: 3, x: 88, y: 74, topColor: '#B8DFFF', botColor: '#FFF9F2' },
  { id: 4, x: 118, y: 80, topColor: '#D8CCFF', botColor: '#FFF9F2' },
  { id: 5, x: 38, y: 46, topColor: '#B8DFFF', botColor: '#FFF9F2' },
  { id: 6, x: 72, y: 42, topColor: '#FFB8C6', botColor: '#FFF9F2' },
  { id: 7, x: 105, y: 48, topColor: '#FFE49B', botColor: '#FFF9F2' },
  { id: 8, x: 52, y: 18, topColor: '#D8CCFF', botColor: '#FFF9F2' },
  { id: 9, x: 86, y: 18, topColor: '#F5C451', botColor: '#FFF5CF' }, // 传说金球
];

type GachaPhase = 'ready' | 'spinning' | 'dropped' | 'revealed' | 'legendary';

export const ActSixGacha: React.FC<ActSixGachaProps> = ({
  pullCount,
  onRecordPull,
  foundHearts,
  onFindHeart,
  onBack,
  onNext,
}) => {
  const [phase, setPhase] = useState<GachaPhase>('ready');
  const [knobTurns, setKnobTurns] = useState(0);
  const [droppedIsLegendary, setDroppedIsLegendary] = useState(false);
  const [droppedColor, setDroppedColor] = useState('#FFB8C6');
  const [currentItem, setCurrentItem] = useState<GachaItem | null>(null);
  const [historyItems, setHistoryItems] = useState<GachaItem[]>([]);
  const seenIdsRef = useRef<Set<number>>(new Set());

  const act6HeartId = 'heart-act6-gacha';
  const isHeartFound = foundHearts.includes(act6HeartId);

  const guaranteeAt = LOVE_CONFIG.act6.legendaryGuaranteeAt;
  const pullsRemainingForLegend = useMemo(() => {
    const mod = pullCount % guaranteeAt;
    return guaranteeAt - mod;
  }, [pullCount, guaranteeAt]);

  const handleSpin = () => {
    if (phase === 'spinning' || phase === 'dropped') return;
    soundEngine.playGachaSpin();
    setPhase('spinning');
    setKnobTurns((t) => t + 1);

    const nextPullNum = pullCount + 1;
    const isLegend = nextPullNum % guaranteeAt === 0;
    setDroppedIsLegendary(isLegend);
    const colors = ['#FFB8C6', '#FFE49B', '#B8DFFF', '#D8CCFF'];
    setDroppedColor(isLegend ? '#F5C451' : colors[nextPullNum % colors.length]);

    window.setTimeout(() => {
      onRecordPull();
      setPhase('dropped');
      soundEngine.playSoftBoing();
    }, 920);
  };

  const handleOpenCapsule = () => {
    if (phase !== 'dropped') return;

    if (droppedIsLegendary) {
      soundEngine.playMagicChime();
      setPhase('legendary');
      return;
    }

    soundEngine.playPopHeart();
    const pool = LOVE_CONFIG.act6.gachaPool;
    let candidates = pool.filter((item) => !seenIdsRef.current.has(item.id));
    if (candidates.length === 0) {
      seenIdsRef.current.clear();
      candidates = pool;
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    seenIdsRef.current.add(picked.id);
    setCurrentItem(picked);
    setHistoryItems((prev) => [picked, ...prev].slice(0, 6));
    setPhase('revealed');
  };

  return (
    <main className="act-shell act6-theme">
      <div className="act-inner-scroll">
        <header className="act-topbar">
          <button type="button" className="act-back-pill" onClick={onBack}>
            ← 特权卡
          </button>
          <span className="act-chapter-tag">第六幕 · 恋爱专属盲盒机</span>
          <span className="act-topbar-spacer" />
        </header>

        <div className="gacha-header-block">
          <h1 className="act-hand-title">{LOVE_CONFIG.act6.title}</h1>
          <p className="gacha-counter-pill">
            已扭出 <strong>{pullCount}</strong> 颗甜 · 再抽{' '}
            <strong>{pullsRemainingForLegend}</strong> 次必出隐藏传说惊喜
          </p>
        </div>

        {/* 粉色复古扭蛋机主体舞台 */}
        <section className="gacha-machine-stage" aria-label="粉色复古恋爱扭蛋机">
          <div className="gacha-machine-body">
            {/* 顶部奶油皇冠帽 */}
            <div className="gacha-cap-top">
              <span>SWEET · LSQ</span>
            </div>

            {/* 透明玻璃球穹顶（装满滚动碰撞的彩色扭蛋球） */}
            <div className="gacha-glass-dome">
              <div className="gacha-glass-glare" aria-hidden="true" />
              {CAPSULE_BALLS.map((ball, idx) => (
                <motion.div
                  key={ball.id}
                  className="gacha-inner-ball"
                  style={{
                    left: `${ball.x}px`,
                    top: `${ball.y}px`,
                    background: `linear-gradient(180deg, ${ball.topColor} 50%, ${ball.botColor} 50%)`,
                  }}
                  animate={
                    phase === 'spinning'
                      ? {
                          x: [0, idx % 2 === 0 ? 18 : -18, idx % 3 === 0 ? -12 : 14, 0],
                          y: [0, -28 - (idx % 4) * 6, 8, -14, 0],
                          rotate: [0, 180, 360],
                        }
                      : { y: [0, idx % 2 === 0 ? -2 : 2, 0] }
                  }
                  transition={
                    phase === 'spinning'
                      ? { duration: 0.45, repeat: 2, ease: 'easeInOut' }
                      : { duration: 3 + (idx % 3), repeat: Infinity, ease: 'easeInOut' }
                  }
                />
              ))}

              {/* 隐藏爱心 #5：藏在扭蛋机透明玻璃内缘 */}
              <button
                type="button"
                className={`hidden-heart-inline gacha-heart-spot ${isHeartFound ? 'is-found' : ''}`}
                aria-label="收集第五颗隐藏小心心"
                title="扭蛋机玻璃后藏着最后一颗小心心"
                onClick={() => onFindHeart(act6HeartId, LOVE_CONFIG.easterEggs.hiddenHeartFoundNames[4])}
              >
                <HandDrawnHeartIcon size={15} filled={isHeartFound} />
              </button>
            </div>

            {/* 粉色复古机身（中央可点击旋转摇杆 + 底部出蛋口） */}
            <div className="gacha-base-pink">
              <div className="gacha-knob-plate">
                <motion.button
                  type="button"
                  className="gacha-knob-btn"
                  aria-label="转动粉色复古扭蛋机摇杆"
                  onClick={handleSpin}
                  animate={{ rotate: knobTurns * 180 }}
                  transition={{ type: 'spring', stiffness: 180, damping: 14 }}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                >
                  <span className="gacha-knob-bar" />
                </motion.button>
              </div>

              <div className="gacha-dispenser-row">
                <div className="gacha-chute">
                  <AnimatePresence>
                    {phase === 'dropped' && (
                      <motion.button
                        type="button"
                        key="dropped-capsule"
                        className={`gacha-dropped-capsule ${droppedIsLegendary ? 'is-legend' : ''}`}
                        style={{
                          background: `linear-gradient(180deg, ${droppedColor} 50%, #FFF9F2 50%)`,
                        }}
                        initial={{ y: -38, scale: 0.5, rotate: -90, opacity: 0 }}
                        animate={{
                          y: [0, -6, 0],
                          scale: 1,
                          rotate: 0,
                          opacity: 1,
                        }}
                        exit={{ scale: 1.4, opacity: 0 }}
                        transition={{
                          y: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
                          scale: { type: 'spring', stiffness: 280, damping: 16 },
                        }}
                        onClick={handleOpenCapsule}
                        aria-label="点击打开刚掉出的扭蛋"
                      >
                        <span>拆开</span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                  {phase !== 'dropped' && <span className="chute-label">出蛋口</span>}
                </div>
              </div>
            </div>
          </div>

          {/* 扭蛋机旁加油助威的粉色小猪哼哼 */}
          <motion.img
            src="./assets/images/pig-front.png"
            alt="在复古扭蛋机旁加油的粉色小猪哼哼"
            className="gacha-side-pig"
            animate={phase === 'spinning' ? { y: [0, -8, 0] } : { scaleY: [1, 1.02, 1] }}
            transition={{ duration: phase === 'spinning' ? 0.3 : 3.6, repeat: Infinity }}
          />
        </section>

        {/* 主操作按钮 */}
        <div className="gacha-controls">
          {phase === 'dropped' ? (
            <motion.button
              type="button"
              className="storybook-primary-btn is-pink-btn"
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
              onClick={handleOpenCapsule}
            >
              <span>点我打开这颗{droppedIsLegendary ? '金色传说' : '彩色'}扭蛋！</span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              className="storybook-primary-btn"
              disabled={phase === 'spinning'}
              whileTap={{ scale: 0.94 }}
              onClick={handleSpin}
            >
              <span className="btn-shimmer" />
              <span>{phase === 'spinning' ? '扭蛋咕噜噜滚动中…' : '扭一颗甜给陆诗晴'}</span>
            </motion.button>
          )}
        </div>

        {/* 普通 / 稀有开蛋惊喜展示卡片 */}
        <AnimatePresence mode="wait">
          {phase === 'revealed' && currentItem && (
            <motion.div
              key={currentItem.id}
              className={`gacha-result-card is-${currentItem.rarity}`}
              initial={{ opacity: 0, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              <div className="gacha-result-top">
                <span className={`rarity-pill is-${currentItem.rarity}`}>
                  {currentItem.rarity === 'rare' ? '★ 稀有甜蜜' : '• 普通小甜'}
                </span>
                <span className="category-pill">{currentItem.category}</span>
              </div>

              <p className="gacha-result-text">{currentItem.text}</p>

              <div className="gacha-reaction-row">
                {currentItem.reaction === 'flower' ? (
                  <HandDrawnFlowerIcon size={24} />
                ) : (
                  <img
                    src={
                      currentItem.reaction === 'hug'
                        ? './assets/images/pig-hug-want.png'
                        : currentItem.reaction === 'blush'
                        ? './assets/images/pig-face-shy.png'
                        : './assets/images/pig-face-joy.png'
                    }
                    alt="小猪哼哼的可爱反应"
                    className="gacha-reaction-mini"
                  />
                )}
                <span>哼哼悄悄把这份甜放进了你口袋里</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 最近扭出的甜意收藏条 */}
        {historyItems.length > 1 && (
          <div className="gacha-history-strip">
            <span className="history-title">刚刚扭出的小纸条：</span>
            <div className="history-pills">
              {historyItems.slice(1, 4).map((item) => (
                <span key={item.id} className="history-chip">
                  {item.text.replace(/\n/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="act-bottom-cta">
          <motion.button
            type="button"
            className="storybook-ghost-btn is-wide-ghost"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              soundEngine.playPageFlip();
              onNext();
            }}
          >
            回到气象台 · 今天的天气由你决定 →
          </motion.button>
        </div>
      </div>

      {/* ★ 连续抽取 5 次必出的隐藏传说级扭蛋：黑屏聚光灯 + 小猪捧大束鲜花走来 ★ */}
      <AnimatePresence>
        {phase === 'legendary' && (
          <motion.div
            className="legendary-spotlight-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          >
            {/* 柔和暖金舞台聚光灯束 */}
            <motion.div
              className="legendary-light-beam"
              initial={{ opacity: 0, scaleX: 0.5 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.9, delay: 0.25 }}
              aria-hidden="true"
            />

            <div className="legendary-content">
              <motion.span
                className="legendary-badge"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                ✦ 隐藏传说级扭蛋 · LEGENDARY ✦
              </motion.span>

              {/* 小猪哼哼捧着一大束手绘水彩鲜花走向屏幕 */}
              <motion.div
                className="legendary-pig-bouquet"
                initial={{ scale: 0.62, y: 42, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ delay: 0.35, duration: 1.1, ease: 'easeOut' }}
              >
                <img
                  src="./assets/images/pig-front.png"
                  alt="捧着大束鲜花走向陆诗晴的小猪哼哼"
                  className="legendary-pig-img"
                />
                <img
                  src="./assets/images/pig-face-joy.png"
                  alt=""
                  aria-hidden="true"
                  className="pig-front-face-swap"
                />
                <motion.div
                  className="legendary-bouquet-prop"
                  animate={{ rotate: [-2, 2, -2], y: [0, -3, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <FlowerBouquetSvg />
                </motion.div>
              </motion.div>

              <div className="legendary-lines">
                {LOVE_CONFIG.act6.legendaryLines.map((line, i) => (
                  <motion.p
                    key={line}
                    className={i === 1 ? 'is-gold-main' : ''}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 + i * 0.7, duration: 0.65 }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              <motion.div
                className="legendary-actions"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.0 }}
              >
                <button
                  type="button"
                  className="storybook-primary-btn"
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setPhase('ready');
                  }}
                >
                  收下这份偏爱 ♥
                </button>
                <button
                  type="button"
                  className="legendary-next-link"
                  onClick={() => {
                    soundEngine.playPageFlip();
                    setPhase('ready');
                    onNext();
                  }}
                >
                  前往第七幕 · 今天的天气由你决定 →
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

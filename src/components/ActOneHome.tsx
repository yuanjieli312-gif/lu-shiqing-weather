import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { RainCanvas } from './RainCanvas';
import { DriftingClouds } from './DriftingClouds';
import { FloatingPigletButton } from './FloatingPigletButton';
import { HenghengPiglet } from './HenghengPiglet';
import {
  HandDrawnFlowerIcon,
  HandDrawnHeartIcon,
  MagnifierIcon,
  MusicNoteIcon,
  RainBulletinIcon,
  ReplayIcon,
} from './HandDrawnIcons';
import { CulpritRevealModal } from './CulpritRevealModal';
import { soundEngine } from '../utils/soundEngine';

interface ActOneHomeProps {
  isReturningVisitor: boolean;
  foundHearts: string[];
  onFindHeart: (heartId: string, label: string) => void;
  onReplayPrelude: () => void;
  onEnterAct2Preview: () => void;
  onOpenSecretLetter: () => void;
  musicOn: boolean;
  onToggleMusic: () => void;
}

const LOCAL_CLOUD_DROPS = [
  { left: '14%', delay: '0s', dur: '1.15s' },
  { left: '26%', delay: '0.45s', dur: '1.05s' },
  { left: '38%', delay: '0.18s', dur: '1.22s' },
  { left: '50%', delay: '0.62s', dur: '0.98s' },
  { left: '63%', delay: '0.31s', dur: '1.18s' },
  { left: '74%', delay: '0.78s', dur: '1.08s' },
  { left: '84%', delay: '0.12s', dur: '1.25s' },
];

export const ActOneHome: React.FC<ActOneHomeProps> = ({
  isReturningVisitor,
  foundHearts,
  onFindHeart,
  onReplayPrelude,
  onEnterAct2Preview,
  onOpenSecretLetter,
  musicOn,
  onToggleMusic,
}) => {
  const [showReturningBanner, setShowReturningBanner] = useState(isReturningVisitor);
  const [lightningActive, setLightningActive] = useState(false);

  const [pigBubble, setPigBubble] = useState<string | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  const [flowerBurstKey, setFlowerBurstKey] = useState(0);
  const [toast, setToast] = useState<{ id: number; text: string; kind: 'heart' | 'flower' | 'cloud' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [culpritOpen, setCulpritOpen] = useState(false);

  const act1HeartId = 'heart-act1-bulletin';
  const isAct1HeartFound = foundHearts.includes(act1HeartId);

  const showToast = useCallback((text: string, kind: 'heart' | 'flower' | 'cloud' = 'heart') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, kind });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const showPigBubble = useCallback((text: string, duration = 2700) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setPigBubble(text);
    bubbleTimerRef.current = window.setTimeout(() => setPigBubble(null), duration);
  }, []);

  // 偶尔触发可爱的乌云小闪电
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const interval = window.setInterval(() => {
      if (Math.random() < 0.65) {
        setLightningActive(true);
        window.setTimeout(() => setLightningActive(false), 380);
      }
    }, 6800);

    return () => window.clearInterval(interval);
  }, []);

  // 点击“晴”字 -> 小猪哼哼偷偷送出一朵小花
  const handleClickQing = () => {
    soundEngine.playPopHeart();
    setFlowerBurstKey((k) => k + 1);
    showToast(LOVE_CONFIG.easterEggs.qingFlowerToast, 'flower');
    showPigBubble('哼哼把这朵雨后小雏菊藏进你手心啦', 2800);
  };

  // 点击气鼓鼓大乌云 -> 冒出小电光
  const handleClickGrumpyCloud = () => {
    soundEngine.playSoftBoing();
    setLightningActive(true);
    window.setTimeout(() => setLightningActive(false), 420);
    showPigBubble('呜哇！这朵乌云气压好高，哼哼乖乖撑伞扛住！', 2500);
  };

  // 点击隐藏爱心
  const handleCollectHeart = () => {
    onFindHeart(act1HeartId, LOVE_CONFIG.easterEggs.hiddenHeartFoundNames[0]);
  };

  const toggleMusic = () => {
    onToggleMusic();
  };

  const titleParts = LOVE_CONFIG.stationTitleZh.split('晴');

  return (
    <main className="act1-scene">
      {/* 1. 全画幅日系水彩雨景背景 */}
      <div className="act1-bg-layer">
        <img
          src="./assets/images/bg-rainy-station.webp"
          alt="雨天的日系治愈手绘山坡与复古气象小屋"
          className="act1-bg-img"
        />
        <div className="act1-atmosphere-veil" />
      </div>

      {/* 2. 三层景深细雨与地面涟漪 Canvas */}
      <RainCanvas intensity="medium" />

      {/* 3. 背景缓慢飘动的可点击手绘云朵（点击变爱心飘走） */}
      <DriftingClouds onCloudPopped={(msg) => showToast(msg, 'cloud')} />

      {/* 4. 可爱型雷暴柔和闪电微光 */}
      <AnimatePresence>
        {lightningActive && (
          <motion.div
            className="lightning-flash-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0.2, 0.75, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36 }}
          />
        )}
      </AnimatePresence>

      {/* 5. 顶部彩蛋轻提示 Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="easter-toast"
            initial={{ opacity: 0, y: -14, x: '-50%', scale: 0.94 }}
            animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
            exit={{ opacity: 0, y: -10, x: '-50%', scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          >
            {toast.kind === 'flower' ? (
              <HandDrawnFlowerIcon size={18} />
            ) : (
              <HandDrawnHeartIcon size={16} />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. 绘本内容主舞台 */}
      <div className="act1-content">
        {/* 顶部气象台刊头 */}
        <motion.header
          className="station-masthead"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        >
          <div className="masthead-left-spacer">
            <button
              type="button"
              className="soft-icon-btn"
              title="重看开场小猪哼哼修气象仪动画"
              aria-label="重看开场动画"
              onClick={() => {
                soundEngine.playSoftClick();
                onReplayPrelude();
              }}
            >
              <ReplayIcon size={15} />
            </button>
          </div>

          <div className="masthead-center">
            <div className="station-pill">
              <span className="station-live-dot" />
              <span className="station-pill-text">第一幕 · 紧急天气预警</span>
            </div>

            <h2 className="station-title-zh">
              <span>{titleParts[0]}</span>
              <button
                type="button"
                className="qing-easter-char"
                onClick={handleClickQing}
                title="点一下“晴”字试试"
                aria-label="点击晴字触发小花彩蛋"
              >
                晴
              </button>
              <span>{titleParts[1] ?? ''}</span>
            </h2>
            <p className="station-title-en">{LOVE_CONFIG.stationTitleEn}</p>
          </div>

          <div className="masthead-controls">
            <button
              type="button"
              className={`soft-icon-btn ${musicOn ? 'is-active' : ''}`}
              onClick={toggleMusic}
              title={musicOn ? '关闭背景八音盒与雨声' : '开启背景八音盒与细雨声'}
              aria-label={musicOn ? '关闭音乐' : '开启音乐'}
            >
              <MusicNoteIcon size={17} muted={!musicOn} />
            </button>

            {foundHearts.length > 0 && (
              <button
                type="button"
                className="hearts-badge-btn"
                onClick={() => {
                  if (foundHearts.length >= LOVE_CONFIG.easterEggs.totalHiddenHearts) {
                    onOpenSecretLetter();
                  } else {
                    showToast(
                      `已收集 ${foundHearts.length}/${LOVE_CONFIG.easterEggs.totalHiddenHearts} 颗隐藏小心心，全找到会解锁隐藏情书哦`,
                      'heart'
                    );
                  }
                }}
                aria-label="隐藏爱心收集进度"
              >
                <HandDrawnHeartIcon size={12} />
                <span>
                  {foundHearts.length}/{LOVE_CONFIG.easterEggs.totalHiddenHearts}
                </span>
              </button>
            )}
          </div>
        </motion.header>

        {/* 二次访问温柔问候彩蛋 */}
        <AnimatePresence>
          {showReturningBanner && (
            <motion.div
              className="returning-banner"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.4 }}
            >
              <div className="returning-banner-text">
                <div>{LOVE_CONFIG.returningGreeting.line1}</div>
                <div style={{ color: 'var(--coffee-soft)' }}>{LOVE_CONFIG.returningGreeting.line2}</div>
              </div>
              <button
                type="button"
                className="returning-banner-close"
                aria-label="关闭问候提示"
                onClick={() => setShowReturningBanner(false)}
              >
                ×
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 中央绘本电影主舞台：气鼓鼓大乌云 + 穿黄色雨衣的粉色小猪「哼哼」 */}
        <section className="hero-illustration-stage" aria-label="乌云与小猪哼哼插画舞台">
          {/* 气鼓鼓大乌云 */}
          <motion.div
            className="grumpy-cloud-wrapper"
            onClick={handleClickGrumpyCloud}
            initial={{ opacity: 0, y: -22, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: lightningActive ? [-2, -6, 0, -4, 0] : [0, -7, 0],
              x: lightningActive ? [-4, 4, -3, 3, 0] : [0, 3, 0, -3, 0],
              scale: lightningActive ? [1, 1.05, 0.98, 1.02, 1] : 1,
            }}
            transition={{
              opacity: { duration: 0.7 },
              y: lightningActive
                ? { duration: 0.35 }
                : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
              x: lightningActive
                ? { duration: 0.35 }
                : { duration: 7.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            whileTap={{ scale: 0.95 }}
          >
            {lightningActive && <div className="cloud-spark-glow" />}
            <img
              src="./assets/images/cloud-grumpy.png"
              alt="气鼓鼓的可爱水彩大乌云"
              className="grumpy-cloud-img"
            />
            <div className="cloud-local-rain" aria-hidden="true">
              {LOCAL_CLOUD_DROPS.map((drop, i) => (
                <span
                  key={i}
                  className="cloud-drop"
                  style={{
                    left: drop.left,
                    animationDelay: drop.delay,
                    animationDuration: drop.dur,
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* 灵魂主角：穿黄色雨衣、撑透明伞的粉色小猪「哼哼」 */}
          <HenghengPiglet
            bubbleText={pigBubble}
            onShowBubble={showPigBubble}
            flowerBurstKey={flowerBurstKey}
            isModalOpen={culpritOpen}
          />
        </section>

        {/* 主副标题排印 */}
        <motion.div
          className="act1-headline-block"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
        >
          <h1 className="act1-main-title">{LOVE_CONFIG.act1.headline}</h1>
          <p className="act1-sub-title">
            {LOVE_CONFIG.act1.subheadlineLine1}
            <br />
            {LOVE_CONFIG.act1.subheadlineLine2}
          </p>
        </motion.div>

        {/* 手工棉纸胶带气象观测报告单 */}
        <motion.section
          className="weather-bulletin"
          aria-label="陆诗晴情绪天气报告单"
          initial={{ opacity: 0, y: 20, rotate: -1.4 }}
          animate={{ opacity: 1, y: 0, rotate: -0.4 }}
          transition={{ duration: 0.7, delay: 0.36, ease: 'easeOut' }}
        >
          <div className="washi-tape-top" aria-hidden="true" />

          <div className="bulletin-header">
            <div className="bulletin-header-title">
              <RainBulletinIcon size={16} />
              <span>实时情绪观测报告</span>
            </div>
            <span className="bulletin-stamp">一级可爱预警</span>
          </div>

          <div className="bulletin-rows">
            {LOVE_CONFIG.act1.weatherReport.map((item) => (
              <div className="bulletin-row" key={item.label}>
                <span className="bulletin-label">{item.label}</span>
                <span className="bulletin-dots" aria-hidden="true" />
                <span
                  className={`bulletin-value ${
                    item.highlight !== 'default' ? `is-${item.highlight}` : ''
                  }`}
                >
                  {item.value}
                  {item.highlight === 'love' && (
                    <motion.span
                      style={{ display: 'inline-flex' }}
                      animate={{ scale: [1, 1.22, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <HandDrawnHeartIcon size={14} />
                    </motion.span>
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* 隐藏彩蛋：全站 5 颗隐藏爱心之第 1 颗 */}
          <button
            type="button"
            className={`hidden-heart-trigger ${isAct1HeartFound ? 'is-found' : ''}`}
            onClick={handleCollectHeart}
            title="咦，这里藏着一颗小心心"
            aria-label="收集第一颗隐藏小心心"
          >
            <HandDrawnHeartIcon size={14} filled={isAct1HeartFound} />
          </button>
        </motion.section>

        {/* 底部弹性主按钮：【查看肇事者】 */}
        <motion.div
          className="act1-cta-area"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.48 }}
        >
          <motion.button
            type="button"
            className="storybook-primary-btn"
            onClick={() => {
              soundEngine.playSoftClick();
              setCulpritOpen(true);
            }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.94, y: 1 }}
            animate={{ y: [0, -3, 0] }}
            transition={{ y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } }}
          >
            <span className="btn-shimmer" />
            <MagnifierIcon size={18} />
            <span>{LOVE_CONFIG.act1.culpritButtonText}</span>
          </motion.button>

          <span className="act1-footer-whisper">
            试着点点哼哼的鼻子、耳朵，或者长按它抱抱吧
          </span>
        </motion.div>
      </div>

      {/* 右下角灵动眨眼探头的悬浮粉色小猪头像按钮 */}
      <FloatingPigletButton />

      {/* 点击【查看肇事者】弹出的三阶段探头举木牌认错演出 */}
      <CulpritRevealModal
        open={culpritOpen}
        onClose={() => setCulpritOpen(false)}
        onProceedToAct2={() => {
          setCulpritOpen(false);
          onEnterAct2Preview();
        }}
      />
    </main>
  );
};

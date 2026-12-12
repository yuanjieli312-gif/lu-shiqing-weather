import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from './config/loveConfig';
import { LoadingPrelude } from './components/LoadingPrelude';
import { ActOneHome } from './components/ActOneHome';
import { ActTwoCourt } from './components/ActTwoCourt';
import { ActThreeVentGame } from './components/ActThreeVentGame';
import { ActFourLetter } from './components/ActFourLetter';
import { ActFiveCoupons } from './components/ActFiveCoupons';
import { ActSixGacha } from './components/ActSixGacha';
import { ActSevenDecision, WeatherChoice } from './components/ActSevenDecision';
import { SecretStarfield } from './components/SecretStarfield';
import { SecretLoveLetterModal } from './components/SecretLoveLetterModal';
import { FloatingPigletButton } from './components/FloatingPigletButton';
import { TouchSparkles } from './components/TouchSparkles';
import { HandDrawnHeartIcon, MusicNoteIcon } from './components/HandDrawnIcons';
import { loadPersistedState, PersistedState, recordVisit, savePersistedState } from './utils/storage';
import { soundEngine } from './utils/soundEngine';

type StageView = 'prelude' | 'act1' | 'act2' | 'act3' | 'act4' | 'act5' | 'act6' | 'act7' | 'starfield';

const STAGE_TO_NUM: Record<StageView, number> = {
  prelude: 1,
  act1: 1,
  act2: 2,
  act3: 3,
  act4: 4,
  act5: 5,
  act6: 6,
  act7: 7,
  starfield: 8,
};

export const App: React.FC = () => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<StageView>('prelude');
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const [isReturning, setIsReturning] = useState(false);
  const [musicOn, setMusicOn] = useState(soundEngine.getEnabled());
  const [secretLetterOpen, setSecretLetterOpen] = useState(false);
  const [globalToast, setGlobalToast] = useState<{ id: number; text: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = LOVE_CONFIG.siteTitle;
    const visit = recordVisit();
    setPersisted(visit.state);
    setIsReturning(visit.isReturning);
  }, []);

  const showGlobalToast = useCallback((text: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setGlobalToast({ id: Date.now(), text });
    toastTimerRef.current = window.setTimeout(() => setGlobalToast(null), 3200);
  }, []);

  const navigateTo = useCallback((nextStage: StageView) => {
    setStage(nextStage);
    setPersisted((prev) => {
      const next = { ...prev, currentAct: STAGE_TO_NUM[nextStage] };
      savePersistedState(next);
      return next;
    });
  }, []);

  const handleFindHeart = useCallback(
    (heartId: string, label: string) => {
      soundEngine.playPopHeart();
      setPersisted((prev) => {
        if (prev.foundHearts.includes(heartId)) {
          if (prev.foundHearts.length >= LOVE_CONFIG.easterEggs.totalHiddenHearts) {
            setSecretLetterOpen(true);
          } else {
            showGlobalToast(
              `已收集 ${prev.foundHearts.length}/${LOVE_CONFIG.easterEggs.totalHiddenHearts} 颗隐藏小心心，集齐 5 颗解锁隐藏情书`
            );
          }
          return prev;
        }
        const nextHearts = [...prev.foundHearts, heartId];
        const next: PersistedState = { ...prev, foundHearts: nextHearts };
        savePersistedState(next);

        if (nextHearts.length >= LOVE_CONFIG.easterEggs.totalHiddenHearts) {
          soundEngine.playMagicChime();
          showGlobalToast('太厉害啦！集齐全部 5 颗隐藏小心心，解锁额外情书！');
          window.setTimeout(() => setSecretLetterOpen(true), 600);
        } else {
          showGlobalToast(
            `发现隐藏小心心 (${nextHearts.length}/${LOVE_CONFIG.easterEggs.totalHiddenHearts}) · ${label}`
          );
        }
        return next;
      });
    },
    [showGlobalToast]
  );

  const handleClaimCoupon = useCallback((couponId: string) => {
    setPersisted((prev) => {
      if (prev.claimedCoupons.includes(couponId)) return prev;
      const next: PersistedState = {
        ...prev,
        claimedCoupons: [...prev.claimedCoupons, couponId],
      };
      savePersistedState(next);
      return next;
    });
  }, []);

  const handleRecordGachaPull = useCallback(() => {
    setPersisted((prev) => {
      const next: PersistedState = {
        ...prev,
        gachaPullCount: prev.gachaPullCount + 1,
      };
      savePersistedState(next);
      return next;
    });
  }, []);

  const handleSelectWeatherEnding = useCallback((choice: WeatherChoice) => {
    setPersisted((prev) => {
      const next: PersistedState = {
        ...prev,
        lastWeatherChoice: choice === 'none' ? null : choice,
      };
      savePersistedState(next);
      return next;
    });
  }, []);

  const handleToggleMusic = () => {
    const next = soundEngine.toggle();
    setMusicOn(next);
    if (next) {
      showGlobalToast('已开启温柔八音盒与细雨声');
    }
  };

  const showOuterControls = stage !== 'prelude' && stage !== 'act1';
  const isNightStage = stage === 'act4' || stage === 'starfield';

  return (
    <div className="storybook-viewport">
      <div className="storybook-frame" ref={frameRef}>
        {/* 贯穿全站的细腻棉纸绘本肌理与柔和暗角 */}
        <div className="paper-grain-overlay" aria-hidden="true" />
        <div className="storybook-vignette" aria-hidden="true" />

        {/* 轻柔手绘星星与爱心触控粒子层 */}
        <TouchSparkles containerRef={frameRef} />

        {/* 全局漂浮轻提示 Toast（隐藏爱心、音乐等提示） */}
        <AnimatePresence>
          {globalToast && (
            <motion.div
              key={globalToast.id}
              className="easter-toast"
              initial={{ opacity: 0, y: -14, x: '-50%', scale: 0.94 }}
              animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
              exit={{ opacity: 0, y: -10, x: '-50%', scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            >
              <HandDrawnHeartIcon size={15} />
              <span>{globalToast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 第二幕~星空统一右上角极简音效与隐藏爱心进度 */}
        {showOuterControls && (
          <div className={`global-floating-tools ${isNightStage ? 'is-night' : ''}`}>
            {persisted.foundHearts.length > 0 && (
              <button
                type="button"
                className="hearts-badge-btn"
                onClick={() => {
                  if (persisted.foundHearts.length >= LOVE_CONFIG.easterEggs.totalHiddenHearts) {
                    setSecretLetterOpen(true);
                  } else {
                    showGlobalToast(
                      `已收集 ${persisted.foundHearts.length}/${LOVE_CONFIG.easterEggs.totalHiddenHearts} 颗隐藏小心心，集齐 5 颗解锁额外隐藏情书`
                    );
                  }
                }}
                aria-label="查看隐藏爱心进度"
              >
                <HandDrawnHeartIcon size={12} />
                <span>
                  {persisted.foundHearts.length}/{LOVE_CONFIG.easterEggs.totalHiddenHearts}
                </span>
              </button>
            )}
            <button
              type="button"
              className={`soft-icon-btn ${musicOn ? 'is-active' : ''}`}
              onClick={handleToggleMusic}
              title={musicOn ? '关闭背景八音盒与雨声' : '开启背景八音盒与细雨声'}
              aria-label={musicOn ? '关闭音乐' : '开启音乐'}
            >
              <MusicNoteIcon size={17} muted={!musicOn} />
            </button>
          </div>
        )}

        {/* 绘本全七幕 + 最终星空丝滑转场 */}
        <AnimatePresence mode="wait">
          {(stage === 'prelude' || stage === 'act1') && (
            <motion.div
              key="stage-act1"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.42 }}
            >
              <ActOneHome
                isReturningVisitor={isReturning}
                foundHearts={persisted.foundHearts}
                onFindHeart={handleFindHeart}
                onReplayPrelude={() => setStage('prelude')}
                onEnterAct2Preview={() => navigateTo('act2')}
                onOpenSecretLetter={() => setSecretLetterOpen(true)}
                musicOn={musicOn}
                onToggleMusic={handleToggleMusic}
              />
            </motion.div>
          )}

          {stage === 'act2' && (
            <motion.div
              key="stage-act2"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ActTwoCourt
                foundHearts={persisted.foundHearts}
                onFindHeart={handleFindHeart}
                onBack={() => navigateTo('act1')}
                onNext={() => navigateTo('act3')}
              />
            </motion.div>
          )}

          {stage === 'act3' && (
            <motion.div
              key="stage-act3"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ActThreeVentGame
                foundHearts={persisted.foundHearts}
                onFindHeart={handleFindHeart}
                onBack={() => navigateTo('act2')}
                onNext={() => navigateTo('act4')}
              />
            </motion.div>
          )}

          {stage === 'act4' && (
            <motion.div
              key="stage-act4"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            >
              <ActFourLetter
                foundHearts={persisted.foundHearts}
                onFindHeart={handleFindHeart}
                onBack={() => navigateTo('act3')}
                onNext={() => navigateTo('act5')}
              />
            </motion.div>
          )}

          {stage === 'act5' && (
            <motion.div
              key="stage-act5"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ActFiveCoupons
                claimedCoupons={persisted.claimedCoupons}
                onClaimCoupon={handleClaimCoupon}
                onBack={() => navigateTo('act4')}
                onNext={() => navigateTo('act6')}
              />
            </motion.div>
          )}

          {stage === 'act6' && (
            <motion.div
              key="stage-act6"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <ActSixGacha
                pullCount={persisted.gachaPullCount}
                onRecordPull={handleRecordGachaPull}
                foundHearts={persisted.foundHearts}
                onFindHeart={handleFindHeart}
                onBack={() => navigateTo('act5')}
                onNext={() => navigateTo('act7')}
              />
            </motion.div>
          )}

          {stage === 'act7' && (
            <motion.div
              key="stage-act7"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
            >
              <ActSevenDecision
                initialChoice={(persisted.lastWeatherChoice as WeatherChoice) || 'none'}
                onSelectChoice={handleSelectWeatherEnding}
                onBack={() => navigateTo('act6')}
                onGoVentGame={() => navigateTo('act3')}
                onOpenStarfield={() => navigateTo('starfield')}
              />
            </motion.div>
          )}

          {stage === 'starfield' && (
            <motion.div
              key="stage-starfield"
              style={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            >
              <SecretStarfield
                onBack={() => navigateTo('act7')}
                onBackToStart={() => navigateTo('act1')}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* 第一幕前奏：紧张反拿扳手修仪器的粉色小猪「哼哼」 */}
        <AnimatePresence>
          {stage === 'prelude' && <LoadingPrelude onComplete={() => navigateTo('act1')} />}
        </AnimatePresence>

        {/* 第二~七幕保持随时可召唤小猪「哼哼」的悬浮小按钮（第一幕内部自带，星空保持纯净静谧） */}
        {showOuterControls && stage !== 'starfield' && <FloatingPigletButton />}

        {/* 集齐 5 颗隐藏爱心后解锁的《额外隐藏情书》 */}
        <SecretLoveLetterModal open={secretLetterOpen} onClose={() => setSecretLetterOpen(false)} />
      </div>
    </div>
  );
};

export default App;

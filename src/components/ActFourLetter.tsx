import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { WarmDeskLampSvg, WarmMilkCupSvg } from './StorybookProps';
import { HandDrawnHeartIcon } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

interface ActFourLetterProps {
  foundHearts: string[];
  onFindHeart: (heartId: string, label: string) => void;
  onBack: () => void;
  onNext: () => void;
}

type EnvelopePhase = 'sealed' | 'opening' | 'opened';

export const ActFourLetter: React.FC<ActFourLetterProps> = ({
  foundHearts,
  onFindHeart,
  onBack,
  onNext,
}) => {
  const [envPhase, setEnvPhase] = useState<EnvelopePhase>('sealed');
  const [visibleCount, setVisibleCount] = useState(0);
  const [heartHugged, setHeartHugged] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);

  const act4HeartId = 'heart-act4-lamp';
  const isHeartFound = foundHearts.includes(act4HeartId);

  // 合并基础信件正文与用户在 loveConfig.ts 里可选补充的真实道歉原因/改善行动
  const allBlocks = useMemo(() => {
    const blocks: string[] = [LOVE_CONFIG.letter.salutation];
    LOVE_CONFIG.letter.paragraphs.forEach((p, idx) => {
      blocks.push(p);
      if (idx === 6 && LOVE_CONFIG.letter.specificApologyReason.trim()) {
        blocks.push(LOVE_CONFIG.letter.specificApologyReason.trim());
      }
      if (idx === 11 && LOVE_CONFIG.letter.concreteImprovementPlan.trim()) {
        blocks.push(LOVE_CONFIG.letter.concreteImprovementPlan.trim());
      }
    });
    blocks.push(LOVE_CONFIG.letter.signOff);
    return blocks;
  }, []);

  const isTypingFinished = visibleCount >= allBlocks.length;

  useEffect(() => {
    if (envPhase !== 'opened' || isTypingFinished) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisibleCount(allBlocks.length);
      return;
    }

    const delay = visibleCount === 0 ? 350 : 620;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(allBlocks.length, prev + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [envPhase, visibleCount, isTypingFinished, allBlocks.length]);

  const handleOpenEnvelope = () => {
    if (envPhase !== 'sealed') return;
    soundEngine.playPageFlip();
    setEnvPhase('opening');
    window.setTimeout(() => {
      soundEngine.playPageFlip();
      setEnvPhase('opened');
      setVisibleCount(1);
    }, 780);
  };

  const handleRevealAll = () => {
    if (!isTypingFinished) {
      setVisibleCount(allBlocks.length);
    }
  };

  return (
    <main className="act-shell act4-theme">
      {/* 静谧温暖雨夜窗外细雨与台灯暖光 */}
      <div className="night-window-rain" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="night-rain-drop"
            style={{
              left: `${4 + i * 5.5}%`,
              animationDelay: `${(i % 7) * 0.25}s`,
              animationDuration: `${1.35 + (i % 3) * 0.28}s`,
            }}
          />
        ))}
      </div>
      <div className="night-lamp-glow" aria-hidden="true" />

      <div className="act-inner-scroll" ref={scrollAreaRef}>
        <header className="act-topbar is-dark-top">
          <button type="button" className="act-back-pill is-night" onClick={onBack}>
            ← 解气中心
          </button>
          <span className="act-chapter-tag is-night">第四幕 · 一封认真写给陆诗晴的信</span>
          <span className="act-topbar-spacer" />
        </header>

        {/* 温暖雨夜桌面小景：暖黄小台灯 + 冒热气牛奶 + 安静坐着的小猪哼哼 */}
        <section className="night-desk-scene" aria-label="雨夜温暖书桌插画">
          <div className="desk-lamp-slot">
            <WarmDeskLampSvg className="desk-lamp-svg" />
            {/* 隐藏爱心 #4：悄悄藏在暖黄小台灯灯罩边 */}
            <button
              type="button"
              className={`hidden-heart-inline lamp-heart-spot ${isHeartFound ? 'is-found' : ''}`}
              aria-label="收集第四颗隐藏小心心"
              title="台灯暖光下藏着一颗小心心"
              onClick={() => onFindHeart(act4HeartId, LOVE_CONFIG.easterEggs.hiddenHeartFoundNames[3])}
            >
              <HandDrawnHeartIcon size={15} filled={isHeartFound} />
            </button>
          </div>

          <div className="desk-pig-companion">
            <motion.img
              src="./assets/images/pig-front.png"
              alt="安安静静坐在书桌旁陪伴的粉色小猪哼哼"
              className="desk-pig-img"
              animate={{ scaleY: [1, 1.015, 1] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          <motion.div
            className="desk-milk-slot"
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <WarmMilkCupSvg size={54} />
          </motion.div>
        </section>

        {/* 信封拆封 -> 信纸缓缓舒展 */}
        <AnimatePresence mode="wait">
          {envPhase !== 'opened' ? (
            <motion.section
              key="envelope-stage"
              className="envelope-stage"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18, scale: 0.96 }}
              transition={{ duration: 0.5 }}
            >
              <p className="envelope-lead-copy">
                外面的雨变小了一点。
                <br />
                这里有一封认真写给你的信，点一下爱心火漆印拆开吧。
              </p>

              <motion.button
                type="button"
                className={`wax-envelope-btn ${envPhase === 'opening' ? 'is-opening' : ''}`}
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                aria-label="点击火漆印拆开写给陆诗晴的信"
              >
                {/* 缓缓露出一角的信纸 */}
                <motion.div
                  className="envelope-inner-sheet"
                  animate={envPhase === 'opening' ? { y: -38 } : { y: 0 }}
                  transition={{ duration: 0.55, delay: 0.15 }}
                >
                  <span>To: {LOVE_CONFIG.girlfriendName}</span>
                </motion.div>

                {/* 信封三角形封盖 3D 翻开 */}
                <motion.div
                  className="envelope-flap"
                  animate={envPhase === 'opening' ? { rotateX: -172 } : { rotateX: 0 }}
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                />

                {/* 信封正面口袋 */}
                <div className="envelope-front-pocket">
                  <span className="envelope-to-label">亲启 · {LOVE_CONFIG.girlfriendPetName}</span>
                </div>

                {/* 立体红色爱心火漆印章 */}
                <motion.div
                  className="wax-seal-circle"
                  animate={
                    envPhase === 'opening'
                      ? { scale: [1, 1.35, 0], opacity: [1, 0.9, 0] }
                      : { scale: [1, 1.06, 1] }
                  }
                  transition={
                    envPhase === 'opening'
                      ? { duration: 0.4 }
                      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                >
                  <HandDrawnHeartIcon size={18} />
                  <span>LSQ</span>
                </motion.div>
              </motion.button>
            </motion.section>
          ) : (
            <motion.article
              key="letter-paper"
              className="letter-paper-sheet"
              initial={{ opacity: 0, y: 34, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              onClick={handleRevealAll}
            >
              {/* 可选情侣合照（在 loveConfig.ts 填入路径后自动优雅贴在信纸右上角；留空则显示邮戳） */}
              {LOVE_CONFIG.couplePhotos.letterPhoto ? (
                <div className="letter-polaroid">
                  <img src={LOVE_CONFIG.couplePhotos.letterPhoto} alt="我们的合照" />
                </div>
              ) : (
                <div className="letter-postmark" aria-hidden="true">
                  <span>RAINY NIGHT</span>
                  <small>FOR LSQ</small>
                </div>
              )}

              {!isTypingFinished && (
                <button
                  type="button"
                  className="letter-fast-forward"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVisibleCount(allBlocks.length);
                  }}
                >
                  点击直接显示全文
                </button>
              )}

              <div className="letter-paragraphs">
                {allBlocks.slice(0, visibleCount).map((block, idx) => {
                  const isSalutation = idx === 0;
                  const isSignOff = idx === allBlocks.length - 1;
                  const isApologyHighlight = block.trim() === '对不起。';
                  return (
                    <motion.p
                      key={idx}
                      className={`letter-p ${isSalutation ? 'is-salutation' : ''} ${
                        isSignOff ? 'is-signoff' : ''
                      } ${isApologyHighlight ? 'is-apology-key' : ''}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55 }}
                    >
                      {block}
                    </motion.p>
                  );
                })}
              </div>

              {/* 信件末尾缓慢跳动的手绘爱心：点击后小猪从信纸后面探头轻轻抱住爱心 */}
              {isTypingFinished && (
                <motion.div
                  className="letter-ending-heart-stage"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <AnimatePresence>
                    {heartHugged && (
                      <motion.div
                        className="letter-hugging-pig-wrap"
                        initial={{ y: 36, opacity: 0, scale: 0.85 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                      >
                        <img
                          src="./assets/images/pig-hug-want.png"
                          alt="从信纸后探出头轻轻抱住爱心的小猪哼哼"
                          className="letter-hugging-pig"
                        />
                        <span className="letter-hug-caption">哼哼轻轻抱住了这颗心，也想抱抱你</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="button"
                    className={`letter-beating-heart-btn ${heartHugged ? 'is-hugged' : ''}`}
                    onClick={() => {
                      soundEngine.playPopHeart();
                      setHeartHugged(true);
                    }}
                    animate={{ scale: [1, 1.14, 1, 1.09, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    aria-label="点击信尾跳动的爱心"
                  >
                    <HandDrawnHeartIcon size={30} />
                  </motion.button>
                  {!heartHugged && <span className="letter-heart-tip">轻点这颗跳动的小爱心</span>}
                </motion.div>
              )}
            </motion.article>
          )}
        </AnimatePresence>

        {/* 进入第五幕按钮 */}
        {envPhase === 'opened' && (
          <div className="act-bottom-cta">
            <motion.button
              type="button"
              className="storybook-primary-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                soundEngine.playPageFlip();
                onNext();
              }}
            >
              <span className="btn-shimmer" />
              <span>领取陆诗晴专属特权卡 →</span>
            </motion.button>
          </div>
        )}
      </div>
    </main>
  );
};

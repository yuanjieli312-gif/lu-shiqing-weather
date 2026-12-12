import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { RainCanvas } from './RainCanvas';
import { WarmMilkCupSvg } from './StorybookProps';
import { HandDrawnFlowerIcon, HandDrawnHeartIcon } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

export type WeatherChoice = 'none' | 'sunny' | 'partly' | 'rainy' | 'quiet';

interface ActSevenDecisionProps {
  initialChoice: WeatherChoice;
  onSelectChoice: (choice: WeatherChoice) => void;
  onBack: () => void;
  onGoVentGame: () => void;
  onOpenStarfield: () => void;
}

export const ActSevenDecision: React.FC<ActSevenDecisionProps> = ({
  initialChoice,
  onSelectChoice,
  onBack,
  onGoVentGame,
  onOpenStarfield,
}) => {
  const [choice, setChoice] = useState<WeatherChoice>(initialChoice);

  const pickEnding = (next: Exclude<WeatherChoice, 'none'>) => {
    setChoice(next);
    onSelectChoice(next);
    if (next === 'sunny') {
      soundEngine.playMagicChime();
    } else if (next === 'partly') {
      soundEngine.playPopHeart();
    } else {
      soundEngine.playSoftClick();
    }
  };

  const activeEnding = choice !== 'none' ? LOVE_CONFIG.act7.endings[choice] : null;

  return (
    <main className={`act-shell act7-theme is-mood-${choice}`}>
      {/* 背景回归最初日系水彩气象台山坡，并随她的选择温柔变换光影氛围 */}
      <div className="act7-bg-layer">
        <img
          src="./assets/images/bg-rainy-station.webp"
          alt="陆诗晴专属气象台的日系水彩山坡"
          className="act7-bg-img"
        />
        <div className={`act7-sky-mood-overlay is-${choice}`} />
      </div>

      {/* 选项三：温柔重新飘起细雨 */}
      {choice === 'rainy' && <RainCanvas intensity="light" />}

      {/* 选项一：已经放晴啦 -> 暖阳、手绘彩虹、飘落花朵与漫天爱心 */}
      <AnimatePresence>
        {choice === 'sunny' && (
          <motion.div
            className="sunny-celebration-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          >
            <motion.div
              className="sunny-golden-glow"
              animate={{ scale: [1, 1.08, 1], opacity: [0.75, 0.95, 0.75] }}
              transition={{ duration: 4.5, repeat: Infinity }}
            />
            <motion.svg
              className="sunny-rainbow-arc"
              viewBox="0 0 360 150"
              fill="none"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 0.78, y: 0 }}
              transition={{ duration: 1.1 }}
            >
              <path d="M26 146C54 44 306 44 334 146" stroke="#FFB8C6" strokeWidth="10" strokeLinecap="round" />
              <path d="M40 146C66 58 294 58 320 146" stroke="#FFE49B" strokeWidth="10" strokeLinecap="round" />
              <path d="M54 146C78 72 282 72 306 146" stroke="#B8DFFF" strokeWidth="10" strokeLinecap="round" />
              <path d="M68 146C90 86 270 86 292 146" stroke="#D8CCFF" strokeWidth="9" strokeLinecap="round" />
            </motion.svg>

            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                style={{ position: 'absolute', left: `${6 + i * 8}%`, top: '-12px' }}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 520, x: [0, i % 2 === 0 ? 18 : -18, 0], opacity: [0, 0.95, 0] }}
                transition={{ duration: 3.4 + (i % 4) * 0.6, delay: i * 0.25, repeat: Infinity }}
              >
                {i % 3 === 0 ? <HandDrawnFlowerIcon size={20} /> : <HandDrawnHeartIcon size={16} />}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="act-inner-scroll">
        <header className="act-topbar">
          <button type="button" className="act-back-pill" onClick={onBack}>
            ← 盲盒机
          </button>
          <span className="act-chapter-tag">第七幕 · 今天的天气由你决定</span>
          <span className="act-topbar-spacer" />
        </header>

        <motion.div
          className="decision-header-block"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="act-hand-title">
            {LOVE_CONFIG.act7.titleLine1}
            <br />
            {LOVE_CONFIG.act7.titleLine2}
          </h1>
        </motion.div>

        {/* 草地小景与四种结局专属小猪演出 */}
        <section className="decision-meadow-stage" aria-label="草地与小猪哼哼结局舞台">
          <AnimatePresence mode="wait">
            {/* 默认状态：小猪安静坐在草地旁，身旁放着雨伞与两杯热饮 */}
            {choice === 'none' && (
              <motion.div
                key="ending-none"
                className="ending-diorama"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="ending-drinks-pair" aria-hidden="true">
                  <WarmMilkCupSvg size={40} />
                  <WarmMilkCupSvg size={36} />
                </div>
                <img src="./assets/images/pig-umbrella-shy.png" alt="坐在草地身旁放着雨伞和热饮的小猪哼哼" className="ending-pig-main" />
              </motion.div>
            )}

            {/* 结局一：已经放晴啦 -> 开心跳起转圈圈，跑向屏幕大大拥抱！ */}
            {choice === 'sunny' && (
              <motion.div
                key="ending-sunny"
                className="ending-diorama"
                initial={{ opacity: 0, scale: 0.72, y: 24 }}
                animate={{
                  opacity: 1,
                  scale: [0.85, 1.12, 1.05],
                  y: [16, -18, 0],
                  rotate: [0, 360],
                }}
                transition={{
                  rotate: { duration: 0.75, ease: 'easeOut' },
                  scale: { duration: 0.9, ease: 'easeOut' },
                  y: { duration: 0.9, ease: 'easeOut' },
                }}
              >
                <img src="./assets/images/pig-hug-want.png" alt="开心跳起来张开怀抱跑向陆诗晴的小猪哼哼" className="ending-pig-main is-hug-run" />
              </motion.div>
            )}

            {/* 结局二：有一点点消气了 -> 从云朵后面小心翼翼探出头递出一朵小花 */}
            {choice === 'partly' && (
              <motion.div
                key="ending-partly"
                className="ending-diorama is-partly"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <motion.div
                  className="partly-peek-pig"
                  initial={{ y: 30 }}
                  animate={{ y: 0 }}
                  transition={{ type: 'spring', stiffness: 170, damping: 18 }}
                >
                  <img src="./assets/images/pig-front.png" alt="从云朵后面探出头递出小花的小猪哼哼" className="ending-pig-main is-partly-pig" />
                  <img src="./assets/images/pig-face-shy.png" alt="" aria-hidden="true" className="pig-front-face-swap" />
                </motion.div>
                <motion.div
                  className="partly-offer-flower"
                  animate={{ rotate: [-6, 6, -6], y: [0, -3, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                >
                  <HandDrawnFlowerIcon size={40} />
                </motion.div>
                <div className="partly-front-cloud" aria-hidden="true" />
              </motion.div>
            )}

            {/* 结局三：还在生气呢 -> 重新撑开雨伞，在身边放下一张小木凳安静陪着 */}
            {choice === 'rainy' && (
              <motion.div
                key="ending-rainy"
                className="ending-diorama is-rainy-companion"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <img src="./assets/images/pig-umbrella-shy.png" alt="重新撑开雨伞静静陪着陆诗晴的小猪哼哼" className="ending-pig-main" />
                <div className="companion-wooden-stool" aria-hidden="true">
                  <span className="stool-top" />
                  <span className="stool-legs" />
                  <small>留给你的小凳子</small>
                </div>
              </motion.div>
            )}

            {/* 结局四：想自己安静一会儿 -> 轻轻放下热牛奶与小毯子，蹑手蹑脚离开画面 */}
            {choice === 'quiet' && (
              <motion.div
                key="ending-quiet"
                className="ending-diorama is-quiet-space"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {/* 留在原地的热牛奶与柔软奶油小毯子 */}
                <div className="quiet-care-kit">
                  <WarmMilkCupSvg size={48} />
                  <div className="folded-blanket-pill">
                    <span>折好的暖暖小毯子</span>
                  </div>
                </div>
                {/* 小猪蹑手蹑脚慢慢走离画面 */}
                <motion.img
                  src="./assets/images/pig-side.png"
                  alt="轻轻放下热牛奶后蹑手蹑脚离开画面的小猪哼哼"
                  className="quiet-tiptoe-pig"
                  initial={{ x: 0, opacity: 1 }}
                  animate={{ x: 180, opacity: 0 }}
                  transition={{ delay: 0.7, duration: 2.6, ease: 'easeInOut' }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* 选择后的温柔回应卡片 */}
        <AnimatePresence mode="wait">
          {activeEnding && (
            <motion.div
              key={choice}
              className="ending-response-card"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
            >
              {activeEnding.lines.map((line) => (
                <p key={line}>“{line}”</p>
              ))}
              {choice === 'rainy' && (
                <div className="rainy-choice-extra">
                  <button type="button" className="storybook-ghost-btn" onClick={onGoVentGame}>
                    再去解气中心下一场雨
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 四个平等、无施压、全部可自由点击的温柔选项 */}
        <section className="decision-options-grid" aria-label="选择陆诗晴此刻的天气">
          <button
            type="button"
            className={`decision-option-btn ${choice === 'sunny' ? 'is-selected' : ''}`}
            onClick={() => pickEnding('sunny')}
          >
            <span className="opt-ico" aria-hidden="true">☀️</span>
            <span>{LOVE_CONFIG.act7.endings.sunny.label}</span>
          </button>

          <button
            type="button"
            className={`decision-option-btn ${choice === 'partly' ? 'is-selected' : ''}`}
            onClick={() => pickEnding('partly')}
          >
            <span className="opt-ico" aria-hidden="true">🌤️</span>
            <span>{LOVE_CONFIG.act7.endings.partly.label}</span>
          </button>

          <button
            type="button"
            className={`decision-option-btn ${choice === 'rainy' ? 'is-selected' : ''}`}
            onClick={() => pickEnding('rainy')}
          >
            <span className="opt-ico" aria-hidden="true">🌧️</span>
            <span>{LOVE_CONFIG.act7.endings.rainy.label}</span>
          </button>

          <button
            type="button"
            className={`decision-option-btn ${choice === 'quiet' ? 'is-selected' : ''}`}
            onClick={() => pickEnding('quiet')}
          >
            <span className="opt-ico" aria-hidden="true">🌙</span>
            <span>{LOVE_CONFIG.act7.endings.quiet.label}</span>
          </button>
        </section>

        {/* 底部不起眼的神秘小星星 -> 点击进入最终彩蛋《写给陆诗晴的星空》 */}
        <footer className="decision-secret-footer">
          <motion.button
            type="button"
            className="secret-star-trigger"
            onClick={() => {
              soundEngine.playMagicChime();
              onOpenStarfield();
            }}
            animate={{
              opacity: [0.55, 1, 0.55],
              scale: [1, 1.18, 1],
              rotate: [0, 8, -8, 0],
            }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            aria-label="点亮这颗小小的星星，进入写给陆诗晴的隐藏星空"
            title="咦，这里有一颗闪烁的小星星……"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
                fill="#FFE49B"
                stroke="#C99432"
                strokeWidth="1.2"
              />
            </svg>
          </motion.button>
        </footer>
      </div>
    </main>
  );
};

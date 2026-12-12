import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import {
  CoverNoseTrottersSvg,
  HandDrawnFlowerIcon,
  HandDrawnHeartIcon,
  SweatDropSvg,
} from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

export type PigMoodMode =
  | 'umbrella'    // 默认：雨中撑透明小伞、微低头偷偷抬头看陆诗晴
  | 'noseSquish'  // 点击鼻子：鼻子轻轻缩进去再回弹 + “哼唧”
  | 'earBlush'    // 点击耳朵：耳朵害羞抖动两下、脸颊变红
  | 'coverNose5'  // 连点 5 次：慌张捂住鼻子、耳朵耷拉下来
  | 'hugWant'     // 长按小猪：闭眼张开小猪蹄求抱抱 + 周围飘爱心
  | 'idlePeek';   // 长时间无操作：偷偷观察 / 低头对着两只小猪蹄

interface HenghengPigletProps {
  bubbleText: string | null;
  onShowBubble: (text: string, duration?: number) => void;
  flowerBurstKey: number;
  isModalOpen: boolean;
}

const HUG_HEARTS = [
  { id: 'h1', left: '6%', top: '34%', delay: 0, size: 15, dx: -14 },
  { id: 'h2', left: '84%', top: '28%', delay: 0.18, size: 17, dx: 12 },
  { id: 'h3', left: '16%', top: '12%', delay: 0.34, size: 13, dx: -8 },
  { id: 'h4', left: '78%', top: '10%', delay: 0.48, size: 14, dx: 10 },
  { id: 'h5', left: '48%', top: '2%', delay: 0.22, size: 16, dx: 2 },
  { id: 'h6', left: '90%', top: '52%', delay: 0.6, size: 12, dx: 14 },
];

/**
 * 场景二灵魂主角 · 穿黄色雨衣（胸口红心 LSQ）的奶油粉色小猪「哼哼」
 * 完整支持 5 大专属细腻交互：
 * 1. 点鼻子：鼻子轻缩回弹 + 轻柔短促“哼唧”声 + 随机 5 句可爱气泡
 * 2. 点耳朵：耳朵害羞抖动两下 + 脸颊泛红 + 专属天线台词
 * 3. 连续点击 5 次：慌张捂住鼻子 + 双耳耷拉 + 暖心哄人台词
 * 4. 长按小猪：切换闭眼张蹄求抱抱原画 + 周围飘起粉色爱心 + 申请抱抱台词
 * 5. 长时间无操作：偷偷观察或低头对着小猪蹄 + 轻柔碎碎念
 */
export const HenghengPiglet: React.FC<HenghengPigletProps> = ({
  bubbleText,
  onShowBubble,
  flowerBurstKey,
  isModalOpen,
}) => {
  const [mood, setMood] = useState<PigMoodMode>('umbrella');
  const [noseRippleKey, setNoseRippleKey] = useState(0);
  const [tapHintVisible, setTapHintVisible] = useState(true);

  const consecutiveTapsRef = useRef(0);
  const tapResetTimerRef = useRef<number | null>(null);
  const moodRevertTimerRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const lastActivityRef = useRef<number>(Date.now());
  const noseIdxRef = useRef(0);
  const bodyIdxRef = useRef(0);

  const scheduleMoodRevert = useCallback((ms: number) => {
    if (moodRevertTimerRef.current) window.clearTimeout(moodRevertTimerRef.current);
    moodRevertTimerRef.current = window.setTimeout(() => {
      setMood('umbrella');
    }, ms);
  }, []);

  // 长时间无操作（约 11 秒）-> 偷偷观察屏幕前用户或低头对着两只小猪蹄
  useEffect(() => {
    const touchActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', touchActivity, { passive: true });

    const idleCheck = window.setInterval(() => {
      const idleSec = (Date.now() - lastActivityRef.current) / 1000;
      if (idleSec >= 11 && !isModalOpen && mood === 'umbrella') {
        setMood('idlePeek');
        const list = LOVE_CONFIG.easterEggs.pigIdlePhrases;
        onShowBubble(list[Math.floor(Math.random() * list.length)], 3600);
        lastActivityRef.current = Date.now();
        scheduleMoodRevert(3600);
      }
    }, 3500);

    return () => {
      window.removeEventListener('pointerdown', touchActivity);
      window.clearInterval(idleCheck);
    };
  }, [isModalOpen, mood, onShowBubble, scheduleMoodRevert]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
      if (moodRevertTimerRef.current) window.clearTimeout(moodRevertTimerRef.current);
      if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    };
  }, []);

  // 统一记录连续点击计数（连续点 5 次触发慌张捂鼻子 + 双耳耷拉）
  const registerTapAndCheckFive = useCallback((): boolean => {
    setTapHintVisible(false);
    lastActivityRef.current = Date.now();
    consecutiveTapsRef.current += 1;

    if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
    tapResetTimerRef.current = window.setTimeout(() => {
      consecutiveTapsRef.current = 0;
    }, 4500);

    if (consecutiveTapsRef.current >= 5) {
      consecutiveTapsRef.current = 0;
      soundEngine.playSoftOink();
      setMood('coverNose5');
      onShowBubble(LOVE_CONFIG.easterEggs.pigPokeFiveTimesLine, 4200);
      scheduleMoodRevert(4200);
      return true;
    }
    return false;
  }, [onShowBubble, scheduleMoodRevert]);

  // 1. 点击小猪的鼻子
  const handleNoseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (registerTapAndCheckFive()) return;

    soundEngine.playSoftOink();
    setNoseRippleKey((k) => k + 1);
    setMood('noseSquish');
    const list = LOVE_CONFIG.easterEggs.pigNosePhrases;
    const phrase = list[noseIdxRef.current % list.length];
    noseIdxRef.current += 1;
    onShowBubble(phrase, 2700);
    scheduleMoodRevert(900);
  };

  // 2. 点击小猪的耳朵
  const handleEarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (registerTapAndCheckFive()) return;

    soundEngine.playEarWiggle();
    setMood('earBlush');
    onShowBubble(LOVE_CONFIG.easterEggs.pigEarLine, 3000);
    scheduleMoodRevert(1900);
  };

  // 点击小猪身体其他区域
  const handleBodyClick = () => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (registerTapAndCheckFive()) return;

    soundEngine.playSoftBoing();
    setMood('earBlush');
    const list = LOVE_CONFIG.easterEggs.pigBodyTapPhrases;
    const phrase = list[bodyIdxRef.current % list.length];
    bodyIdxRef.current += 1;
    onShowBubble(phrase, 2600);
    scheduleMoodRevert(1600);
  };

  // 4. 长按小猪（按住 >= 420ms -> 闭眼张蹄求抱抱 + 浮现粉色爱心）
  const handlePointerDown = () => {
    lastActivityRef.current = Date.now();
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);

    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setTapHintVisible(false);
      consecutiveTapsRef.current = 0;
      soundEngine.playPopHeart();
      setMood('hugWant');
      onShowBubble(LOVE_CONFIG.easterEggs.pigLongPressHugLine, 3800);
      if (moodRevertTimerRef.current) window.clearTimeout(moodRevertTimerRef.current);
    }, 420);
  };

  const handlePointerUpOrCancel = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (longPressTriggeredRef.current || mood === 'hugWant') {
      // 松手后稳定停留 2.4 秒让陆诗晴好好看清小猪闭眼求抱抱的样子
      scheduleMoodRevert(2400);
      window.setTimeout(() => {
        longPressTriggeredRef.current = false;
      }, 120);
    }
  };

  const isUmbrellaPose = mood === 'umbrella' || mood === 'noseSquish' || mood === 'earBlush';

  return (
    <div
      className="hero-pig-anchor"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUpOrCancel}
      onPointerLeave={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={handleBodyClick}
      role="group"
      aria-label="穿黄色雨衣的粉色小猪哼哼，点击鼻子、耳朵或长按试试"
    >
      {/* 头顶柔和手绘说话气泡 */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            key={bubbleText}
            className="pig-speech-bubble"
            initial={{ opacity: 0, y: 10, x: '-50%', scale: 0.9 }}
            animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
            exit={{ opacity: 0, y: 6, x: '-50%', scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            {bubbleText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* “晴”字彩蛋绽放的手绘小雏菊 */}
      <AnimatePresence>
        {flowerBurstKey > 0 && (
          <motion.div
            key={flowerBurstKey}
            style={{
              position: 'absolute',
              left: '-10px',
              top: '28%',
              zIndex: 18,
              pointerEvents: 'none',
            }}
            initial={{ opacity: 0, scale: 0.2, y: 24, rotate: -25 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.3, 1.25, 1.05, 0.9],
              y: -26,
              rotate: [0, 12, -8, 6],
            }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          >
            <HandDrawnFlowerIcon size={34} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 长按求抱抱时周围缓缓浮现的手绘粉色小爱心 */}
      <AnimatePresence>
        {mood === 'hugWant' && (
          <div className="pig-hug-hearts-layer" aria-hidden="true">
            {HUG_HEARTS.map((h) => (
              <motion.div
                key={h.id}
                style={{ position: 'absolute', left: h.left, top: h.top }}
                initial={{ opacity: 0, scale: 0.4, y: 12, x: 0 }}
                animate={{
                  opacity: [0, 0.95, 0.9, 0],
                  scale: [0.5, 1.15, 1, 0.85],
                  y: [-2, -26],
                  x: [0, h.dx],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2.1,
                  delay: h.delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
              >
                <HandDrawnHeartIcon size={h.size} />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* 小猪主体舞台（根据真实手绘立绘自然切换，绝不机械左右摇摆） */}
      <motion.div
        className="hero-pig-wrapper"
        initial={{ opacity: 0, y: 20, scale: 0.94 }}
        animate={
          mood === 'noseSquish'
            ? {
                opacity: 1,
                y: [0, 2.5, -2.5, 0],
                scaleX: [1, 1.045, 0.97, 1],
                scaleY: [1, 0.94, 1.035, 1],
                rotate: 0,
              }
            : mood === 'earBlush'
            ? {
                opacity: 1,
                y: [0, -3, 0, -2, 0],
                rotate: [0, -2.4, 2.2, -1.2, 0],
                scale: 1,
              }
            : mood === 'coverNose5'
            ? {
                opacity: 1,
                y: [0, -5, 1, -2, 0],
                scale: [0.96, 1.02, 1],
                rotate: [0, -1.6, 1.6, 0],
              }
            : mood === 'hugWant'
            ? {
                opacity: 1,
                y: [0, -4, 0],
                scale: [0.96, 1.03, 1.01],
                rotate: 0,
              }
            : {
                // 平静自然微呼吸，避免机械左右摇晃
                opacity: 1,
                y: 0,
                scaleY: [1, 1.016, 1],
                scaleX: [1, 0.994, 1],
                rotate: 0,
              }
        }
        transition={
          mood === 'noseSquish'
            ? { duration: 0.44, ease: [0.34, 1.56, 0.64, 1] }
            : mood === 'earBlush'
            ? { duration: 0.56, ease: 'easeInOut' }
            : mood === 'coverNose5'
            ? { duration: 0.48 }
            : mood === 'hugWant'
            ? { duration: 0.5, ease: 'easeOut' }
            : {
                opacity: { duration: 0.7, delay: 0.12 },
                y: { duration: 0.7, delay: 0.12 },
                scaleY: { duration: 4.1, repeat: Infinity, ease: 'easeInOut' },
                scaleX: { duration: 4.1, repeat: Infinity, ease: 'easeInOut' },
              }
        }
      >
        {/* 姿态 A：默认雨中撑透明小伞（含点击鼻子、点击耳朵的精准热区） */}
        {isUmbrellaPose && (
          <div className="pig-sprite-frame is-umbrella">
            <img
              src="./assets/images/pig-umbrella-shy.png"
              alt="撑着透明小雨伞、穿黄色小雨衣微微内八站立的粉色小猪哼哼"
              className="hero-pig-img"
            />

            {/* 鼻子被按压时的局部 Q 弹回弹柔光波纹 */}
            <AnimatePresence>
              {noseRippleKey > 0 && mood === 'noseSquish' && (
                <motion.span
                  key={noseRippleKey}
                  className="pig-nose-boop-ring"
                  initial={{ opacity: 0.9, scale: 0.5 }}
                  animate={{ opacity: 0, scale: 1.9 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  aria-hidden="true"
                />
              )}
            </AnimatePresence>

            {/* 点耳朵害羞时的双颊粉红晕 + 耳朵微颤提示弧线 */}
            <AnimatePresence>
              {mood === 'earBlush' && (
                <>
                  <motion.div
                    className="pig-blush-overlay"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1.15 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    aria-hidden="true"
                  >
                    <span className="pig-blush-cheek" />
                    <span className="pig-blush-cheek" />
                  </motion.div>
                  <motion.svg
                    className="pig-ear-wiggle-marks"
                    viewBox="0 0 120 42"
                    fill="none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0, 1, 0], y: [0, -2, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.65 }}
                    aria-hidden="true"
                  >
                    <path d="M12 18C8 13 9 7 14 4" stroke="#E88399" strokeWidth="2" strokeLinecap="round" />
                    <path d="M108 18C112 13 111 7 106 4" stroke="#E88399" strokeWidth="2" strokeLinecap="round" />
                  </motion.svg>
                </>
              )}
            </AnimatePresence>

            {/* 精准交互热区：椭圆形粉色小猪鼻子 */}
            <button
              type="button"
              className="pig-hotspot-nose"
              aria-label="戳戳小猪哼哼的粉色鼻子"
              title="点点哼哼的鼻子"
              onClick={handleNoseClick}
            />

            {/* 精准交互热区：左/右两只三角形小猪耳朵 */}
            <button
              type="button"
              className="pig-hotspot-ear-left"
              aria-label="摸摸小猪哼哼的左耳朵"
              title="点点哼哼的耳朵"
              onClick={handleEarClick}
            />
            <button
              type="button"
              className="pig-hotspot-ear-right"
              aria-label="摸摸小猪哼哼的右耳朵"
              title="点点哼哼的耳朵"
              onClick={handleEarClick}
            />
          </div>
        )}

        {/* 姿态 B：连点 5 次 -> 慌张捂住自己鼻子 + 两只耳朵委屈耷拉（无接缝专属合成底图 + 抬起捂鼻小猪蹄） */}
        {mood === 'coverNose5' && (
          <div className="pig-sprite-frame is-front-pose">
            <img
              src="./assets/images/pig-cover-nose-base.png"
              alt="慌张捂住鼻子、两只耳朵委屈耷拉下来的粉色小猪哼哼"
              className="hero-pig-img is-front-scale"
            />
            {/* 两只小猪蹄慌张抬起精准捂住粉色猪鼻子的动态叠层 */}
            <motion.div
              className="pig-cover-nose-trotters"
              initial={{ y: 16, opacity: 0, scale: 0.92 }}
              animate={{ y: [0, -1.5, 0], opacity: 1, scale: 1 }}
              transition={{ y: { duration: 0.4, repeat: Infinity }, opacity: { duration: 0.16 } }}
            >
              <CoverNoseTrottersSvg />
            </motion.div>
            <div className="pig-panic-sweat" aria-hidden="true">
              <SweatDropSvg size={11} />
            </div>
          </div>
        )}

        {/* 姿态 C：长按小猪 -> 闭上眼睛、张开两只小猪蹄求抱抱 */}
        {mood === 'hugWant' && (
          <div className="pig-sprite-frame is-hug-pose">
            <img
              src="./assets/images/pig-hug-want.png"
              alt="闭上眼睛张开两只小猪蹄求抱抱的粉色小猪哼哼"
              className="hero-pig-img is-hug-scale"
            />
          </div>
        )}

        {/* 姿态 D：长时间无操作 -> 心虚偷瞄屏幕前用户 / 低头对小猪蹄 */}
        {mood === 'idlePeek' && (
          <div className="pig-sprite-frame is-front-pose">
            <img
              src="./assets/images/pig-front.png"
              alt="心虚偷偷瞄着陆诗晴的粉色小猪哼哼"
              className="hero-pig-img is-front-scale"
            />
            <img
              src="./assets/images/pig-face-guilty.png"
              alt=""
              aria-hidden="true"
              className="pig-front-face-swap is-guilty-swap"
            />
          </div>
        )}
      </motion.div>

      {/* 极低调初次引导提示，任意点击后消失 */}
      {tapHintVisible && (
        <motion.span
          className="pig-tap-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.48, 0.9, 0.48] }}
          transition={{ duration: 2.8, repeat: Infinity }}
        >
          点点鼻子 / 长按哼哼
        </motion.span>
      )}
    </div>
  );
};

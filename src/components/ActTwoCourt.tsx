import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { GavelSvg, GiantMilkTeaSvg } from './StorybookProps';
import { HandDrawnHeartIcon, SweatDropSvg } from './HandDrawnIcons';
import { soundEngine } from '../utils/soundEngine';

type PunishmentMode = 'idle' | 'essay' | 'squats' | 'milktea' | 'corner';

interface ActTwoCourtProps {
  foundHearts: string[];
  onFindHeart: (heartId: string, label: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const ActTwoCourt: React.FC<ActTwoCourtProps> = ({
  foundHearts,
  onFindHeart,
  onBack,
  onNext,
}) => {
  const [punishment, setPunishment] = useState<PunishmentMode>('idle');
  const [completedSet, setCompletedSet] = useState<Record<string, boolean>>({});
  const [gavelStrikeKey, setGavelStrikeKey] = useState(0);

  // 惩罚专属动态数值状态
  const [essayStack, setEssayStack] = useState(0); // 0..6 堆到淹没
  const [squatCount, setSquatCount] = useState(0); // 0..100
  const [squatDone, setSquatDone] = useState(false);
  const [cornerProgress, setCornerProgress] = useState(0); // 0..100

  const intervalRef = useRef<number | null>(null);
  const act2HeartId = 'heart-act2-court';
  const isHeartFound = foundHearts.includes(act2HeartId);

  const clearTimers = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const triggerPunishment = (mode: PunishmentMode) => {
    clearTimers();
    soundEngine.playGavelTap();
    setGavelStrikeKey((k) => k + 1);
    setPunishment(mode);
    setCompletedSet((prev) => ({ ...prev, [mode]: true }));

    if (mode === 'essay') {
      setEssayStack(1);
      let step = 1;
      intervalRef.current = window.setInterval(() => {
        step += 1;
        setEssayStack(step);
        if (step % 2 === 0) soundEngine.playPageFlip();
        if (step >= 6) {
          clearTimers();
        }
      }, 340);
    } else if (mode === 'squats') {
      setSquatCount(0);
      setSquatDone(false);
      let c = 0;
      intervalRef.current = window.setInterval(() => {
        c = Math.min(100, c + 5);
        setSquatCount(c);
        if (c === 100) {
          setSquatDone(true);
          soundEngine.playSoftOink();
          clearTimers();
        }
      }, 105);
    } else if (mode === 'milktea') {
      soundEngine.playPopHeart();
    } else if (mode === 'corner') {
      setCornerProgress(0);
      let p = 0;
      intervalRef.current = window.setInterval(() => {
        p = Math.min(100, p + 4);
        setCornerProgress(p);
        if (p >= 100) clearTimers();
      }, 100);
    }
  };

  const completedCount = Object.keys(completedSet).length;

  return (
    <main className="act-shell act2-theme">
      {/* 柔和顶部射灯光束与手绘法庭纹理 */}
      <div className="court-spotlight-beam" aria-hidden="true" />

      <div className="act-inner-scroll">
        {/* 顶部极简书签头 */}
        <header className="act-topbar">
          <button type="button" className="act-back-pill" onClick={onBack}>
            ← 气象台
          </button>
          <span className="act-chapter-tag">第二幕 · 男朋友特别审判庭</span>
          <span className="act-topbar-spacer" />
        </header>

        {/* 案件编号与主标题 */}
        <motion.div
          className="court-header-block"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="court-case-badge">CASE NO. {LOVE_CONFIG.caseNumber}</span>
          <h1 className="act-hand-title">{LOVE_CONFIG.act2.title}</h1>
          <p className="court-defendant-line">被告人：{LOVE_CONFIG.act2.defendant}</p>
        </motion.div>

        {/* 迷你法庭互动主舞台（头顶小射灯 + 被告席 + 小猪 4 种独立惩罚演出） */}
        <section className="court-stage-box" aria-label="小猪哼哼被告席互动舞台">
          {/* 头顶晃动小射灯 */}
          <motion.div
            className="court-lamp-fixture"
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <div className="court-lamp-head" />
            <div className="court-lamp-cone" />
          </motion.div>

          {/* 右上角会敲下去的小木法槌 */}
          <motion.div
            key={gavelStrikeKey}
            className="court-gavel-deco"
            initial={gavelStrikeKey > 0 ? { rotate: -38 } : false}
            animate={gavelStrikeKey > 0 ? { rotate: [-38, 12, -16, 8, 0] } : { rotate: -6 }}
            transition={{ duration: 0.45 }}
          >
            <GavelSvg size={42} />
          </motion.div>

          {/* 隐藏爱心 #2：悄悄藏在法槌下方案卷边 */}
          <button
            type="button"
            className={`hidden-heart-inline court-heart-spot ${isHeartFound ? 'is-found' : ''}`}
            aria-label="收集第二颗隐藏小心心"
            title="法庭角落藏着一颗小心心"
            onClick={() => onFindHeart(act2HeartId, LOVE_CONFIG.easterEggs.hiddenHeartFoundNames[1])}
          >
            <HandDrawnHeartIcon size={15} filled={isHeartFound} />
          </button>

          {/* 中央小猪「哼哼」根据惩罚模式切换独立大动画！ */}
          <div className="court-actor-stage">
            <AnimatePresence mode="wait">
              {/* 0. 默认站上被告席紧张左右张望 */}
              {punishment === 'idle' && (
                <motion.div
                  key="idle"
                  className="court-pig-stand"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                >
                  <div className="court-bubble">法官大人轻判呀，哼哼紧张得蹄子都出汗了…</div>
                  <motion.div
                    className="court-pig-body-wrap"
                    animate={{ x: [-3, 3, -3], rotate: [-1.2, 1.2, -1.2] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <img src="./assets/images/pig-front.png" alt="站在被告席紧张张望的小猪哼哼" className="court-pig-img" />
                    <img src="./assets/images/pig-face-guilty.png" alt="" aria-hidden="true" className="pig-front-face-swap" />
                  </motion.div>
                </motion.div>
              )}

              {/* 1. 罚他写检讨：狂写纸越堆越高，最后被检讨纸山淹没只露出两只猪耳朵 */}
              {punishment === 'essay' && (
                <motion.div
                  key="essay"
                  className="court-pig-stand"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="court-bubble">
                    {essayStack < 6 ? '沙沙沙…陆诗晴我错啦（正在狂写一万字）' : '唔唔…被检讨书埋起来啦（只剩两只耳朵）'}
                  </div>
                  <div className="essay-scene-wrap">
                    <motion.div
                      className="essay-pig-buried"
                      animate={
                        essayStack < 6
                          ? { y: [0, 2, -1, 2, 0], rotate: [-2, 2, -2] }
                          : { y: [0, -2, 0] }
                      }
                      transition={{ duration: essayStack < 6 ? 0.35 : 1.6, repeat: Infinity }}
                    >
                      <img src="./assets/images/pig-front.png" alt="疯狂写检讨被纸淹没只露两只耳朵的小猪哼哼" className="court-pig-img" />
                    </motion.div>
                    {/* 越堆越高的手写检讨纸堆 */}
                    <div className="essay-paper-mountain">
                      {Array.from({ length: essayStack }).map((_, idx) => (
                        <motion.div
                          key={idx}
                          className="essay-paper-sheet"
                          style={{
                            bottom: `${idx * 17}px`,
                            transform: `rotate(${idx % 2 === 0 ? -3 - idx : 3 + idx}deg)`,
                          }}
                          initial={{ y: -32, opacity: 0, scale: 0.9 }}
                          animate={{ y: 0, opacity: 1, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        >
                          <span>检讨书 #{idx + 1} · 我错了</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 2. 罚他做 100 个深蹲：高速深蹲计数，最后累趴在地上头顶冒小星星 */}
              {punishment === 'squats' && (
                <motion.div
                  key="squats"
                  className="court-pig-stand"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="court-bubble">
                    {squatDone ? '呼哧呼哧…100个完成，小猪腿软趴下啦…' : `一二！一二！已经做了 ${squatCount} 个！`}
                  </div>
                  <div className="squat-counter-pill">
                    <span>{squatCount}</span>
                    <small>/ 100</small>
                  </div>

                  {!squatDone ? (
                    <motion.div
                      className="court-pig-body-wrap"
                      animate={{
                        scaleY: [1, 0.78, 1.04, 1],
                        scaleX: [1, 1.12, 0.96, 1],
                        y: [0, 14, -3, 0],
                      }}
                      transition={{ duration: 0.24, repeat: Infinity }}
                    >
                      <img src="./assets/images/pig-front.png" alt="正在做深蹲的小猪哼哼" className="court-pig-img" />
                      <div className="squat-sweat-right">
                        <SweatDropSvg size={11} />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      className="squat-exhausted-wrap"
                      initial={{ rotate: 0, y: 0 }}
                      animate={{ rotate: -78, y: 24 }}
                      transition={{ type: 'spring', stiffness: 180, damping: 14 }}
                    >
                      <img src="./assets/images/pig-cover-nose-base.png" alt="累趴在地上冒小星星的小猪哼哼" className="court-pig-img" />
                      {/* 头顶旋转的三颗手绘小星星 */}
                      <motion.div
                        className="dizzy-stars-ring"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                        aria-hidden="true"
                      >
                        <span className="mini-star s1">✦</span>
                        <span className="mini-star s2">✦</span>
                        <span className="mini-star s3">✦</span>
                      </motion.div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* 3. 罚他请我喝奶茶：变出一杯比自己还大的巨型珍珠奶茶努力举到屏幕前 */}
              {punishment === 'milktea' && (
                <motion.div
                  key="milktea"
                  className="court-pig-stand"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="court-bubble">超级无敌加料大奶茶呈上！陆诗晴大人请慢用！</div>
                  <div className="milktea-offer-wrap">
                    <motion.div
                      className="giant-milktea-prop"
                      initial={{ scale: 0.3, y: 40, opacity: 0 }}
                      animate={{ scale: 1, y: [0, -5, 0], opacity: 1 }}
                      transition={{
                        scale: { type: 'spring', stiffness: 260, damping: 16 },
                        y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
                      }}
                    >
                      <GiantMilkTeaSvg />
                    </motion.div>
                    <motion.img
                      src="./assets/images/pig-hug-want.png"
                      alt="努力把超大奶茶举向屏幕前的粉色小猪哼哼"
                      className="milktea-pig-holder"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>
                </motion.div>
              )}

              {/* 4. 让他再反省一下：切真实背面原画走到墙角画圈圈 + 头顶反省进度条 */}
              {punishment === 'corner' && (
                <motion.div
                  key="corner"
                  className="court-pig-stand"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="corner-progress-box">
                    <span>墙角深刻反省中… {cornerProgress}%</span>
                    <div className="corner-progress-track">
                      <div className="corner-progress-fill" style={{ width: `${cornerProgress}%` }} />
                    </div>
                  </div>

                  <motion.div
                    className="corner-scene-wrap"
                    initial={{ x: -24 }}
                    animate={{ x: 24 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                  >
                    <motion.img
                      src="./assets/images/pig-back.png"
                      alt="背过身在墙角蹲着画圈圈反省的小猪哼哼"
                      className="court-pig-img is-corner-pig"
                      animate={{ y: [0, 3, 0], rotate: [-1.5, 1.5, -1.5] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                    {/* 墙角地面画出的旋涡小圈圈 */}
                    <svg className="corner-doodle-spiral" viewBox="0 0 60 28" fill="none" aria-hidden="true">
                      <motion.path
                        d="M30 14C30 11 35 11 36 14C37 18 30 21 25 18C19 15 21 8 30 7C41 6 48 13 44 20C40 26 24 27 16 21"
                        stroke="#8C7366"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeDasharray="120"
                        initial={{ strokeDashoffset: 120 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 2.2, repeat: Infinity }}
                      />
                    </svg>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 原木被告席栏杆（非墙角/深蹲趴倒时显示） */}
            {(punishment === 'idle' || punishment === 'essay') && (
              <div className="court-wooden-dock" aria-hidden="true">
                <span>被告席 · 哼哼</span>
              </div>
            )}
          </div>
        </section>

        {/* 手账卷宗：涉嫌罪名与被告人陈述 */}
        <section className="court-dossier-paper">
          <div className="dossier-title-row">
            <span>起诉状 · 涉嫌罪名</span>
            <span className="dossier-seal">证据确凿</span>
          </div>

          <ol className="dossier-charges-list">
            {LOVE_CONFIG.act2.charges.map((c) => (
              <li key={c.no}>
                <span className="charge-no">{c.no}.</span>
                <span>{c.text}</span>
              </li>
            ))}
          </ol>

          <div className="dossier-statement">
            <div className="statement-tag">被告人陈述</div>
            <p>{LOVE_CONFIG.act2.statementLine1}</p>
            <p className="statement-cheeky">{LOVE_CONFIG.act2.statementLine2}</p>
          </div>
        </section>

        {/* 四大惩罚互动按钮网格（支持任意重复点击切换） */}
        <section className="punishment-grid" aria-label="选择对男朋友的惩罚">
          <motion.button
            type="button"
            className={`punish-btn ${punishment === 'essay' ? 'is-active' : ''}`}
            whileTap={{ scale: 0.94 }}
            onClick={() => triggerPunishment('essay')}
          >
            <span className="punish-btn-title">罚他写检讨</span>
            <span className="punish-btn-sub">{completedSet.essay ? '已埋进纸堆' : '立刻动笔'}</span>
          </motion.button>

          <motion.button
            type="button"
            className={`punish-btn ${punishment === 'squats' ? 'is-active' : ''}`}
            whileTap={{ scale: 0.94 }}
            onClick={() => triggerPunishment('squats')}
          >
            <span className="punish-btn-title">罚他做100个深蹲</span>
            <span className="punish-btn-sub">{completedSet.squats ? '已累趴冒星' : '现场监督'}</span>
          </motion.button>

          <motion.button
            type="button"
            className={`punish-btn ${punishment === 'milktea' ? 'is-active' : ''}`}
            whileTap={{ scale: 0.94 }}
            onClick={() => triggerPunishment('milktea')}
          >
            <span className="punish-btn-title">罚他请我喝奶茶</span>
            <span className="punish-btn-sub">{completedSet.milktea ? '已呈上巨杯' : '加满小料'}</span>
          </motion.button>

          <motion.button
            type="button"
            className={`punish-btn ${punishment === 'corner' ? 'is-active' : ''}`}
            whileTap={{ scale: 0.94 }}
            onClick={() => triggerPunishment('corner')}
          >
            <span className="punish-btn-title">让他再反省一下</span>
            <span className="punish-btn-sub">{completedSet.corner ? '墙角画圈中' : '面壁思过'}</span>
          </motion.button>
        </section>

        {/* 下一步按钮：完成互动后亮起提示，也允许直接前往 */}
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
            <span>{LOVE_CONFIG.act2.nextButtonText} →</span>
          </motion.button>
          <span className="act-sub-hint">
            {completedCount > 0
              ? `已执行 ${completedCount}/4 项惩罚（还可以继续换着罚他哦）`
              : '先点点上面任意一项惩罚，再去看他的认错态度吧'}
          </span>
        </div>
      </div>
    </main>
  );
};

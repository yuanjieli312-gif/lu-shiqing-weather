import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { WhiteBunnyBackSvg } from '../StorybookProps';
import { soundEngine } from '../../utils/soundEngine';

interface CatchDuckGameProps {
  bestScores: { lsq: number; duck: number };
  onSubmitScore: (score: number, rankLabel: string) => void;
}

type HoleKind = 'normal' | 'golden' | 'decoy';

interface ActiveSlot {
  uid: number;
  holeIndex: number;
  kind: HoleKind;
  phrase: string;
  useSideSprite: boolean;
  hit: boolean;
}

interface FloatingFeedback {
  id: number;
  holeIndex: number;
  text: string;
  tone: 'good' | 'gold' | 'bad';
}

const ROUND_SECONDS = 30;
const HOLE_COUNT = 9;

function resolveCatchRank(score: number): string {
  if (score >= 420) return '传说级驯鸭女王 👑';
  if (score >= 260) return '专治笨蛋大师 ✨';
  if (score >= 120) return '抓鸭小能手 🐥';
  return '温柔手下留情 ♥';
}

/**
 * 游乐场游戏 1：《抓捕逃跑的笨蛋鸭！》
 * 30 秒九宫格抱枕冒头快拍挑战：抓逃跑小鸭连击翻倍、抓黄金抱抱鸭加分加时、小心别拍醒睡觉小白兔！
 */
export const CatchDuckGame: React.FC<CatchDuckGameProps> = ({ bestScores, onSubmitScore }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [slots, setSlots] = useState<Record<number, ActiveSlot>>({});
  const [feedbacks, setFeedbacks] = useState<FloatingFeedback[]>([]);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const timeRef = useRef(ROUND_SECONDS);
  const slotsRef = useRef<Record<number, ActiveSlot>>({});
  const spawnTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const uidRef = useRef(1);
  const submittedRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    if (spawnTimerRef.current) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const spawnBatch = useCallback(() => {
    const occupied = new Set(Object.keys(slotsRef.current).map(Number));
    const freeHoles = Array.from({ length: HOLE_COUNT }, (_, i) => i).filter(
      (i) => !occupied.has(i)
    );
    if (freeHoles.length > 0) {
      const isFever = comboRef.current >= 6;
      const count = isFever && freeHoles.length >= 2 && Math.random() < 0.55 ? 2 : 1;

      for (let c = 0; c < count; c++) {
        if (freeHoles.length === 0) break;
        const pickIdx = Math.floor(Math.random() * freeHoles.length);
        const holeIndex = freeHoles.splice(pickIdx, 1)[0];
        const roll = Math.random();
        const kind: HoleKind = roll < 0.14 ? 'golden' : roll < 0.31 ? 'decoy' : 'normal';
        const lines = LOVE_CONFIG.loft.arcade.catchDuckLines;
        const uid = uidRef.current++;

        const nextSlot: ActiveSlot = {
          uid,
          holeIndex,
          kind,
          phrase:
            kind === 'golden'
              ? '抱抱+2秒!'
              : kind === 'decoy'
              ? '嘘~睡觉中'
              : lines[uid % lines.length],
          useSideSprite: uid % 2 === 0,
          hit: false,
        };

        slotsRef.current = { ...slotsRef.current, [holeIndex]: nextSlot };
        setSlots({ ...slotsRef.current });

        const stayMs =
          kind === 'golden'
            ? 1050
            : Math.max(820, 1320 - (ROUND_SECONDS - timeRef.current) * 14);
        window.setTimeout(() => {
          const cur = slotsRef.current[holeIndex];
          if (cur && cur.uid === uid && !cur.hit) {
            const copy = { ...slotsRef.current };
            delete copy[holeIndex];
            slotsRef.current = copy;
            setSlots(copy);
          }
        }, stayMs);
      }
    }

    const nextInterval = Math.max(
      460,
      820 - (ROUND_SECONDS - timeRef.current) * 11 - (comboRef.current >= 6 ? 70 : 0)
    );
    spawnTimerRef.current = window.setTimeout(spawnBatch, nextInterval);
  }, []);

  const finishRound = useCallback(() => {
    clearAllTimers();
    slotsRef.current = {};
    setSlots({});
    setPhase('ended');
    soundEngine.playGameFanfare();
    if (!submittedRef.current) {
      submittedRef.current = true;
      onSubmitScore(scoreRef.current, resolveCatchRank(scoreRef.current));
    }
  }, [clearAllTimers, onSubmitScore]);

  const startRound = () => {
    clearAllTimers();
    scoreRef.current = 0;
    comboRef.current = 0;
    timeRef.current = ROUND_SECONDS;
    slotsRef.current = {};
    submittedRef.current = false;

    setScore(0);
    setCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setSlots({});
    setFeedbacks([]);
    setPhase('playing');
    soundEngine.playSoftQuack();

    spawnBatch();
    countdownTimerRef.current = window.setInterval(() => {
      timeRef.current = Math.max(0, timeRef.current - 1);
      setTimeLeft(timeRef.current);
      if (timeRef.current <= 0) {
        finishRound();
      }
    }, 1000);
  };

  const pushFeedback = (holeIndex: number, text: string, tone: FloatingFeedback['tone']) => {
    const id = Date.now() + Math.random();
    setFeedbacks((prev) => [...prev.slice(-6), { id, holeIndex, text, tone }]);
    window.setTimeout(() => {
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    }, 680);
  };

  const handleTapHole = (holeIndex: number) => {
    if (phase !== 'playing') return;
    const slot = slotsRef.current[holeIndex];
    if (!slot || slot.hit) return;

    slotsRef.current = {
      ...slotsRef.current,
      [holeIndex]: { ...slot, hit: true },
    };
    setSlots({ ...slotsRef.current });

    if (slot.kind === 'decoy') {
      soundEngine.playDecoyBonk();
      comboRef.current = 0;
      scoreRef.current = Math.max(0, scoreRef.current - 10);
      setCombo(0);
      setScore(scoreRef.current);
      pushFeedback(holeIndex, '-10 吵醒兔兔啦', 'bad');
    } else if (slot.kind === 'golden') {
      soundEngine.playMagicChime();
      comboRef.current += 1;
      const gained = 35;
      scoreRef.current += gained;
      timeRef.current = Math.min(ROUND_SECONDS + 8, timeRef.current + 2);
      setCombo(comboRef.current);
      setScore(scoreRef.current);
      setTimeLeft(timeRef.current);
      pushFeedback(holeIndex, `+${gained} & +2秒!`, 'gold');
    } else {
      comboRef.current += 1;
      const mult = comboRef.current >= 6 ? 2 : comboRef.current >= 3 ? 1.5 : 1;
      const gained = Math.round(12 * mult);
      scoreRef.current += gained;
      setCombo(comboRef.current);
      setScore(scoreRef.current);
      soundEngine.playCatchCombo(comboRef.current);
      pushFeedback(holeIndex, `+${gained}!`, 'good');
    }

    window.setTimeout(() => {
      const cur = slotsRef.current[holeIndex];
      if (cur && cur.uid === slot.uid) {
        const copy = { ...slotsRef.current };
        delete copy[holeIndex];
        slotsRef.current = copy;
        setSlots(copy);
      }
    }, 180);
  };

  const timePct = Math.min(100, Math.round((timeLeft / ROUND_SECONDS) * 100));
  const isFever = combo >= 6;

  return (
    <div className="catch-game-wrap">
      <div className="arcade-hud-strip">
        <div className="arcade-stat-box">
          <span>得分</span>
          <strong>{score}</strong>
        </div>
        <div className="arcade-time-col">
          <div className="arcade-time-label">
            <span>{isFever ? '🔥 FEVER ×2' : `连击 ×${combo}`}</span>
            <strong>{timeLeft}s</strong>
          </div>
          <div className="arcade-time-track">
            <div
              className={`arcade-time-fill ${timeLeft <= 7 ? 'is-urgent' : ''}`}
              style={{ width: `${timePct}%` }}
            />
          </div>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="arcade-intro-card">
          <h4>抓捕满屋乱窜的笨蛋小鸭！</h4>
          <p>
            🐥 轻拍逃跑小鸭得分，连击 6 次开启 <strong>FEVER ×2</strong>；
            <br />
            🌟 黄金抱抱鸭 <strong>+35 分且 +2 秒</strong>；🐰 别拍醒睡觉小白兔哦！
          </p>
          <div className="arcade-mini-records">
            <span>🐰 陆诗晴最高：{bestScores.lsq} 分</span>
            <span>🐥 小鸭子最高：{bestScores.duck} 分</span>
          </div>
          <motion.button
            type="button"
            className="arcade-start-btn"
            whileTap={{ scale: 0.95 }}
            onClick={startRound}
          >
            🎯 开始抓捕（30 秒）
          </motion.button>
        </div>
      )}

      {phase === 'playing' && (
        <div className={`catch-grid ${isFever ? 'is-fever' : ''}`} role="grid" aria-label="抓笨蛋鸭游戏区">
          {Array.from({ length: HOLE_COUNT }, (_, idx) => {
            const slot = slots[idx];
            const holeFeedbacks = feedbacks.filter((f) => f.holeIndex === idx);
            return (
              <button
                key={idx}
                type="button"
                className={`catch-hole ${slot?.kind === 'golden' ? 'is-gold-hole' : ''}`}
                onPointerDown={() => handleTapHole(idx)}
                aria-label={`抱枕窝 ${idx + 1}`}
              >
                <span className="catch-cushion-back" aria-hidden="true" />
                <AnimatePresence>
                  {slot && (
                    <motion.div
                      key={slot.uid}
                      className={`catch-pop-target is-${slot.kind} ${slot.hit ? 'is-hit' : ''}`}
                      initial={{ y: 42, scale: 0.72, opacity: 0 }}
                      animate={
                        slot.hit
                          ? { y: 12, scaleX: 1.22, scaleY: 0.68, opacity: 0.2 }
                          : { y: 0, scale: 1, opacity: 1 }
                      }
                      exit={{ y: 38, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    >
                      <span className={`catch-mini-tag is-${slot.kind}`}>{slot.phrase}</span>
                      {slot.kind === 'decoy' ? (
                        <div className="catch-bunny-wrap">
                          <WhiteBunnyBackSvg width={44} />
                        </div>
                      ) : (
                        <img
                          src={
                            slot.kind === 'golden'
                              ? './assets/images/duck-hug-want.png'
                              : slot.useSideSprite
                              ? './assets/images/duck-side.png'
                              : './assets/images/duck-flustered.png'
                          }
                          alt="冒头的小鸭子"
                          className="catch-duck-sprite"
                          draggable={false}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
                <span className="catch-cushion-front" aria-hidden="true" />

                <AnimatePresence>
                  {holeFeedbacks.map((fb) => (
                    <motion.span
                      key={fb.id}
                      className={`catch-float-score is-${fb.tone}`}
                      initial={{ opacity: 1, y: 0, scale: 0.85 }}
                      animate={{ opacity: 0, y: -30, scale: 1.12 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6 }}
                    >
                      {fb.text}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'ended' && (
        <motion.div
          className="arcade-result-card"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="arcade-result-badge">本局结算 · 已同步双人战绩</span>
          <h3>{score} 分</h3>
          <p className="arcade-result-rank">{resolveCatchRank(score)}</p>
          <div className="arcade-mini-records">
            <span>🐰 陆诗晴最高：{Math.max(bestScores.lsq, score)}</span>
            <span>🐥 小鸭子最高：{bestScores.duck}</span>
          </div>
          <motion.button
            type="button"
            className="arcade-start-btn"
            whileTap={{ scale: 0.95 }}
            onClick={startRound}
          >
            🔄 再抓一局
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { soundEngine } from '../../utils/soundEngine';

interface TreatRainGameProps {
  bestScores: { lsq: number; duck: number };
  onSubmitScore: (score: number, rankLabel: string) => void;
}

type FallingKind = 'milktea' | 'cake' | 'heart' | 'storm';

interface FallingEntity {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  kind: FallingKind;
  radius: number;
}

interface CanvasPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

const CANVAS_W = 320;
const CANVAS_H = 330;
const GAME_DURATION = 40;

function resolveRainRank(score: number): string {
  if (score >= 450) return '满糖守护神 🍓';
  if (score >= 280) return '奶茶雷达 MAX 🧋';
  if (score >= 130) return '甜品收集家 ✨';
  return '雨中慢悠悠接糖 ♥';
}

/**
 * 游乐场游戏 2：《接住甜品雨！》
 * 60fps HTML5 Canvas 横向滑指接甜品挑战：接奶茶、草莓蛋糕与红心，躲开臭乌云！
 */
export const TreatRainGame: React.FC<TreatRainGameProps> = ({ bestScores, onSubmitScore }) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const duckImgRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const playerXRef = useRef(CANVAS_W / 2);
  const scoreRef = useRef(0);
  const heartsRef = useRef(3);
  const comboRef = useRef(0);
  const timeRef = useRef(GAME_DURATION);
  const entitiesRef = useRef<FallingEntity[]>([]);
  const popupsRef = useRef<CanvasPopup[]>([]);
  const shakeRef = useRef(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    const img = new Image();
    img.src = './assets/images/duck-front.png';
    img.onload = () => {
      duckImgRef.current = img;
    };
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finishGame = useCallback(() => {
    stopLoop();
    setPhase('ended');
    soundEngine.playGameFanfare();
    if (!submittedRef.current) {
      submittedRef.current = true;
      onSubmitScore(scoreRef.current, resolveRainRank(scoreRef.current));
    }
  }, [stopLoop, onSubmitScore]);

  const startRound = () => {
    stopLoop();
    playerXRef.current = CANVAS_W / 2;
    scoreRef.current = 0;
    heartsRef.current = 3;
    comboRef.current = 0;
    timeRef.current = GAME_DURATION;
    entitiesRef.current = [];
    popupsRef.current = [];
    shakeRef.current = 0;
    submittedRef.current = false;

    setScore(0);
    setHearts(3);
    setTimeLeft(GAME_DURATION);
    setPhase('playing');
    soundEngine.playSoftQuack();

    let lastTs = performance.now();
    let spawnAcc = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const elapsed = GAME_DURATION - timeRef.current;
      const spawnInterval = Math.max(0.36, 0.72 - elapsed * 0.008);
      spawnAcc += dt;
      if (spawnAcc >= spawnInterval) {
        spawnAcc = 0;
        const roll = Math.random();
        const kind: FallingKind =
          roll < 0.24 ? 'storm' : roll < 0.34 ? 'heart' : roll < 0.68 ? 'milktea' : 'cake';
        entitiesRef.current.push({
          x: 24 + Math.random() * (CANVAS_W - 48),
          y: -18,
          vy: 115 + elapsed * 2.4 + Math.random() * 55,
          swayPhase: Math.random() * Math.PI * 2,
          kind,
          radius: 17,
        });
      }

      const px = playerXRef.current;
      const catchY = CANVAS_H - 46;
      const kept: FallingEntity[] = [];

      for (const item of entitiesRef.current) {
        item.y += item.vy * dt;
        item.swayPhase += dt * 3.4;
        item.x = Math.max(20, Math.min(CANVAS_W - 20, item.x + Math.sin(item.swayPhase) * 26 * dt));

        const dx = Math.abs(item.x - px);
        const dy = Math.abs(item.y - catchY);
        if (dx < 34 && dy < 28) {
          if (item.kind === 'storm') {
            heartsRef.current = Math.max(0, heartsRef.current - 1);
            comboRef.current = 0;
            shakeRef.current = 8;
            setHearts(heartsRef.current);
            soundEngine.playDecoyBonk();
            popupsRef.current.push({
              x: item.x,
              y: item.y - 10,
              text: '哎呀乌云!',
              color: '#C84B66',
              alpha: 1,
            });
            if (heartsRef.current <= 0) {
              finishGame();
              return;
            }
          } else {
            comboRef.current += 1;
            const bonus = Math.min(15, comboRef.current * 2);
            const base = item.kind === 'heart' ? 35 : item.kind === 'cake' ? 20 : 15;
            const gained = base + bonus;
            scoreRef.current += gained;
            setScore(scoreRef.current);

            if (item.kind === 'heart' && heartsRef.current < 3) {
              heartsRef.current += 1;
              setHearts(heartsRef.current);
              soundEngine.playMagicChime();
            } else {
              soundEngine.playCatchCombo(comboRef.current);
            }

            popupsRef.current.push({
              x: item.x,
              y: item.y - 12,
              text: `+${gained}`,
              color: item.kind === 'heart' ? '#E65578' : '#8A5618',
              alpha: 1,
            });
          }
          continue;
        }

        if (item.y < CANVAS_H + 26) {
          kept.push(item);
        }
      }
      entitiesRef.current = kept;

      // 渲染 Canvas 画面
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

          if (shakeRef.current > 0.2) {
            ctx.translate(
              (Math.random() - 0.5) * shakeRef.current,
              (Math.random() - 0.5) * shakeRef.current
            );
            shakeRef.current *= 0.84;
          }

          // 奶油治愈天空背景
          const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
          grad.addColorStop(0, '#EBF4FB');
          grad.addColorStop(0.65, '#FFF8EE');
          grad.addColorStop(1, '#F5E4CC');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

          // 下方地毯线
          ctx.fillStyle = '#F7D8DF';
          ctx.beginPath();
          ctx.ellipse(CANVAS_W / 2, CANVAS_H - 12, 138, 18, 0, 0, Math.PI * 2);
          ctx.fill();

          // 绘制接糖果的小鸭子嘎嘎（脸蛋完整露在篮筐上方）
          const duckImg = duckImgRef.current;
          if (duckImg && duckImg.complete) {
            ctx.drawImage(duckImg, px - 28, CANVAS_H - 84, 56, 70);
          } else {
            ctx.fillStyle = '#FFE49B';
            ctx.beginPath();
            ctx.arc(px, CANVAS_H - 50, 22, 0, Math.PI * 2);
            ctx.fill();
          }

          // 胸前抱着的奶油编织小篮筐（不挡住小鸭脸蛋）
          ctx.fillStyle = '#F5DCB8';
          ctx.strokeStyle = '#59473F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(px - 26, CANVAS_H - 31, 52, 16, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#E86A82';
          ctx.font = '10px sans-serif';
          ctx.fillText('♥', px, CANVAS_H - 23);

          // 绘制掉落物体
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const item of entitiesRef.current) {
            ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
            const glyph =
              item.kind === 'milktea'
                ? '🧋'
                : item.kind === 'cake'
                ? '🍰'
                : item.kind === 'heart'
                ? '💗'
                : '⛈️';
            ctx.fillText(glyph, item.x, item.y);
          }

          // 绘制得分漂浮字幕
          const nextPopups: CanvasPopup[] = [];
          ctx.font = 'bold 13px "Quicksand", sans-serif';
          for (const pop of popupsRef.current) {
            pop.y -= 36 * dt;
            pop.alpha -= 1.6 * dt;
            if (pop.alpha > 0) {
              ctx.save();
              ctx.globalAlpha = pop.alpha;
              ctx.fillStyle = pop.color;
              ctx.fillText(pop.text, pop.x, pop.y);
              ctx.restore();
              nextPopups.push(pop);
            }
          }
          popupsRef.current = nextPopups;

          ctx.restore();
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    timerRef.current = window.setInterval(() => {
      timeRef.current = Math.max(0, timeRef.current - 1);
      setTimeLeft(timeRef.current);
      if (timeRef.current <= 0) {
        finishGame();
      }
    }, 1000);
  };

  const updatePointerX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    playerXRef.current = Math.max(28, Math.min(CANVAS_W - 28, x));
  };

  return (
    <div className="treat-game-wrap">
      <div className="arcade-hud-strip">
        <div className="arcade-stat-box">
          <span>甜度</span>
          <strong>{score}</strong>
        </div>
        <div className="arcade-hearts-bar" aria-label={`剩余生命 ${hearts} 颗心`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < hearts ? 'is-alive' : 'is-lost'}>
              {i < hearts ? '💗' : '🤍'}
            </span>
          ))}
        </div>
        <div className="arcade-stat-box">
          <span>倒计时</span>
          <strong>{timeLeft}s</strong>
        </div>
      </div>

      {phase === 'ready' && (
        <div className="arcade-intro-card">
          <h4>左右滑动帮嘎嘎接住甜品雨！</h4>
          <p>
            🧋 奶茶 +15、🍰 蛋糕 +20、💗 红心回血 +35；
            <br />
            ⛈️ 千万躲开臭乌云！连着接住有额外糖分加成～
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
            🧋 开始接甜品（40 秒）
          </motion.button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="treat-canvas-wrap">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="treat-game-canvas"
            onPointerDown={(e) => {
              (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
              updatePointerX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === 'touch' || e.pointerType === 'mouse') {
                updatePointerX(e.clientX);
              }
            }}
          />
          <span className="treat-drag-tip">👆 在画布上左右滑动控制小鸭移动</span>
        </div>
      )}

      {phase === 'ended' && (
        <motion.div
          className="arcade-result-card"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <span className="arcade-result-badge">甜品雨结算 · 已同步双人战绩</span>
          <h3>{score} 分</h3>
          <p className="arcade-result-rank">{resolveRainRank(score)}</p>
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
            🔄 再玩一局
          </motion.button>
        </motion.div>
      )}
    </div>
  );
};

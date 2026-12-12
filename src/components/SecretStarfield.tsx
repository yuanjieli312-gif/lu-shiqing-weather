import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LOVE_CONFIG } from '../config/loveConfig';
import { WhiteBunnyBackSvg } from './StorybookProps';
import { soundEngine } from '../utils/soundEngine';

interface SecretStarfieldProps {
  onBack: () => void;
  onBackToStart: () => void;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

interface MorphStar {
  x: number;
  y: number;
  scatterX: number;
  scatterY: number;
  textX: number;
  textY: number;
  heartX: number;
  heartY: number;
  size: number;
  hue: string;
  phase: number;
}

/**
 * 最终彩蛋 · 写给陆诗晴的星空
 * - Canvas 深蓝夜空 + 闪烁繁星 + 优雅流星
 * - 星辰粒子真实采样汇聚成「陆 诗 晴」三字，随后流动化作一颗巨大脉动星光爱心
 * - 小猪「哼哼」（真实水彩背影）与代表陆诗晴的白色小兔子肩并肩坐在弯月上一起看星星
 */
export const SecretStarfield: React.FC<SecretStarfieldProps> = ({ onBack, onBackToStart }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [morphLabel, setMorphLabel] = useState<'scatter' | 'name' | 'heart'>('scatter');
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 390;
    let height = 844;
    let bgStars: BgStar[] = [];
    let morphStars: MorphStar[] = [];
    const meteors: ShootingStar[] = [];
    let startTime = performance.now();
    let mode: 'scatter' | 'name' | 'heart' = 'scatter';

    const sampleNamePoints = (w: number, h: number): Array<{ x: number; y: number }> => {
      const off = document.createElement('canvas');
      off.width = Math.floor(w);
      off.height = Math.floor(h * 0.42);
      const octx = off.getContext('2d');
      if (!octx) return [];
      octx.clearRect(0, 0, off.width, off.height);
      const fontSize = Math.min(82, Math.floor(w * 0.21));
      octx.font = `700 ${fontSize}px "LXGW WenKai", "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif`;
      octx.fillStyle = '#FFFFFF';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('陆  诗  晴', off.width / 2, off.height * 0.56);

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const pts: Array<{ x: number; y: number }> = [];
      const step = Math.max(4, Math.floor(w / 82));
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          const alpha = data[(y * off.width + x) * 4 + 3];
          if (alpha > 130) {
            pts.push({ x, y: y + h * 0.04 });
          }
        }
      }
      return pts;
    };

    const sampleHeartPoints = (w: number, h: number, count: number): Array<{ x: number; y: number }> => {
      const cx = w / 2;
      const cy = h * 0.27;
      const scale = Math.min(w * 0.0175, 7.2);
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < count; i++) {
        // 外轮廓为主 + 少量内部闪耀填充星尘
        const isInner = i % 5 === 0;
        const t = (i / count) * Math.PI * 2;
        const rFactor = isInner ? 0.45 + Math.random() * 0.48 : 0.94 + Math.random() * 0.12;
        const hx = 16 * Math.pow(Math.sin(t), 3) * scale * rFactor;
        const hy =
          -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
          scale *
          rFactor;
        pts.push({ x: cx + hx, y: cy + hy });
      }
      return pts;
    };

    const setup = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgStars = Array.from({ length: 95 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025,
      }));

      const rawTextPts = sampleNamePoints(width, height);
      const targetCount = Math.min(260, Math.max(150, rawTextPts.length));
      const heartPts = sampleHeartPoints(width, height, targetCount);

      morphStars = Array.from({ length: targetCount }, (_, i) => {
        const tp =
          rawTextPts.length > 0
            ? rawTextPts[Math.floor((i / targetCount) * rawTextPts.length)]
            : { x: width / 2, y: height * 0.25 };
        const hp = heartPts[i % heartPts.length];
        const sx = Math.random() * width;
        const sy = Math.random() * height * 0.48;
        const palette = ['#FFF9F2', '#FFE49B', '#FFB8C6', '#D8CCFF', '#B8DFFF'];
        return {
          x: sx,
          y: sy,
          scatterX: sx,
          scatterY: sy,
          textX: tp.x,
          textY: tp.y,
          heartX: hp.x,
          heartY: hp.y,
          size: 1.2 + Math.random() * 1.6,
          hue: palette[i % palette.length],
          phase: Math.random() * Math.PI * 2,
        };
      });

      startTime = performance.now();
      mode = 'scatter';
      setMorphLabel('scatter');
    };

    setup();
    window.addEventListener('resize', setup);

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;

      // 阶段编排：0~1.1s 散落闪烁 -> 1.1~5.6s 汇聚「陆 诗 晴」 -> 5.6s 后化作巨大脉动爱心
      const nextMode: 'scatter' | 'name' | 'heart' =
        reduced || elapsed >= 5.6 ? 'heart' : elapsed >= 1.0 ? 'name' : 'scatter';
      if (nextMode !== mode) {
        mode = nextMode;
        setMorphLabel(nextMode);
      }

      ctx.clearRect(0, 0, width, height);

      // 1. 远景繁星闪烁
      for (const s of bgStars) {
        s.phase += s.speed;
        const alpha = 0.28 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 249, 242, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 偶尔划过的流星
      if (!reduced && Math.random() < 0.012 && meteors.length < 2) {
        meteors.push({
          x: width * (0.25 + Math.random() * 0.7),
          y: height * (0.04 + Math.random() * 0.22),
          vx: -5.5 - Math.random() * 3,
          vy: 2.6 + Math.random() * 1.6,
          len: 52 + Math.random() * 36,
          alpha: 0.95,
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 8, m.y - m.vy * 8);
        grad.addColorStop(0, `rgba(255, 249, 232, ${m.alpha})`);
        grad.addColorStop(1, 'rgba(255, 249, 232, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 8, m.y - m.vy * 8);
        ctx.stroke();

        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.018;
        if (m.alpha <= 0 || m.x < -60) meteors.splice(i, 1);
      }

      // 3. 星辰粒子编队（「陆 诗 晴」 -> 巨大脉动爱心）
      const pulse = mode === 'heart' ? 1 + 0.04 * Math.sin(now * 0.0026) : 1;
      const cx = width / 2;
      const cy = height * 0.27;

      for (const p of morphStars) {
        const tx =
          mode === 'name'
            ? p.textX
            : mode === 'heart'
            ? cx + (p.heartX - cx) * pulse
            : p.scatterX;
        const ty =
          mode === 'name'
            ? p.textY
            : mode === 'heart'
            ? cy + (p.heartY - cy) * pulse
            : p.scatterY;

        const ease = reduced ? 0.25 : 0.068;
        p.x += (tx - p.x) * ease;
        p.y += (ty - p.y) * ease;

        p.phase += 0.045;
        const twinkle = 0.65 + 0.35 * Math.sin(p.phase);

        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = mode === 'heart' ? '#FFB8C6' : p.hue;
        ctx.shadowColor = mode === 'heart' ? '#FFB8C6' : '#FFE49B';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setup);
    };
  }, [replaySeed]);

  return (
    <main className="act-shell starfield-theme">
      <canvas
        ref={canvasRef}
        className="starfield-canvas"
        onClick={() => {
          soundEngine.playMagicChime();
          setReplaySeed((s) => s + 1);
        }}
      />

      <div className="act-inner-scroll starfield-scroll">
        <header className="act-topbar is-dark-top">
          <button type="button" className="act-back-pill is-night" onClick={onBack}>
            ← 回到草地
          </button>
          <span className="act-chapter-tag is-star">
            {morphLabel === 'name' ? '✦ 星星拼出了你的名字 ✦' : '✦ 写给陆诗晴的星空 ✦'}
          </span>
          <span className="act-topbar-spacer" />
        </header>

        {/* 为上方「陆 诗 晴」-> 巨大星光爱心粒子奇观留出干净通透的观星天幕 */}
        <div
          className="starfield-sky-window"
          onClick={() => {
            soundEngine.playMagicChime();
            setReplaySeed((s) => s + 1);
          }}
          title="轻点夜空可重看星辰汇聚成陆诗晴与爱心"
        >
          <span className="starfield-tap-tip">轻点夜空重看星辰汇聚</span>
        </div>

        {/* 弯弯月亮上：黄雨衣小猪「哼哼」背影 + 代表陆诗晴的白色小兔子背影一起看星星 */}
        <motion.section
          className="moon-couple-stage"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.4 }}
          aria-label="小猪哼哼和白色小兔子坐在月亮上背对着屏幕一起看星星"
        >
          <div className="moon-companions">
            <motion.img
              src="./assets/images/pig-back.png"
              alt="穿黄色雨衣、露着小卷尾巴的小猪哼哼背影"
              className="moon-pig-back"
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="moon-bunny-wrap"
              animate={{ y: [0, -2.5, 0], rotate: [-1, 1, -1] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <WhiteBunnyBackSvg width={56} />
            </motion.div>
          </div>

          {/* 暖奶油发光弯月 */}
          <svg className="crescent-moon-seat" viewBox="0 0 260 72" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="moonGrad" x1="0" y1="0" x2="260" y2="72" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF5D4" />
                <stop offset="55%" stopColor="#FFE49B" />
                <stop offset="100%" stopColor="#F5C968" />
              </linearGradient>
            </defs>
            <path
              d="M14 14C62 56 198 56 246 14C212 72 48 72 14 14Z"
              fill="url(#moonGrad)"
              opacity="0.96"
            />
          </svg>
        </motion.section>

        {/* 逐行浮现的星空深情告白 */}
        <section className="starfield-poetic-lines" aria-label="给陆诗晴的未来天气预报">
          {LOVE_CONFIG.starfield.lines.map((line, i) => (
            <motion.p
              key={i}
              className={`star-line ${i === 0 ? 'is-star-name' : ''}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4 + i * 0.95, duration: 0.85 }}
            >
              {line}
            </motion.p>
          ))}

          {/* 停顿两秒后缓缓浮现最后一句 */}
          <motion.p
            className="star-final-goodnight"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 7.4, duration: 1.1 }}
          >
            {LOVE_CONFIG.starfield.finalGoodnight}
          </motion.p>
        </section>

        {/* 底部温柔回看入口与极细专属落款 */}
        <motion.footer
          className="starfield-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 8.1, duration: 0.9 }}
        >
          <button type="button" className="star-restart-btn" onClick={onBackToStart}>
            回到第一幕 · 从头再看一遍
          </button>
          <div className="star-colophon">
            <div>{LOVE_CONFIG.starfield.footerLine1}</div>
            <div>{LOVE_CONFIG.starfield.footerLine2}</div>
          </div>
        </motion.footer>
      </div>
    </main>
  );
};

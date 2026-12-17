import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  color: string;
  width: number;
}

interface TouchRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

interface SparkDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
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
 * - 轻触夜空任意位置都会漾开星光涟漪并划出几颗迷你流星
 * - 小鸭子「嘎嘎」（水彩背影）与代表陆诗晴的白色小兔子肩并肩坐在弯月上一起看星星
 */
export const SecretStarfield: React.FC<SecretStarfieldProps> = ({ onBack, onBackToStart }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<TouchRipple[]>([]);
  const miniMeteorsRef = useRef<ShootingStar[]>([]);
  const sparksRef = useRef<SparkDot[]>([]);
  const [morphLabel, setMorphLabel] = useState<'scatter' | 'name' | 'heart'>('scatter');
  const [replaySeed, setReplaySeed] = useState(0);

  const spawnSkyTouchMagic = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    soundEngine.playSoftClick();

    // 两圈同心星光水波纹
    ripplesRef.current.push(
      { x, y, r: 4, maxR: 58, alpha: 0.85, color: '255, 228, 155' },
      { x, y, r: 2, maxR: 38, alpha: 0.72, color: '255, 184, 198' }
    );

    // 2~3 颗从触碰处划过的迷你流星
    const meteorPalette = ['255, 244, 214', '255, 198, 214', '184, 223, 255'];
    const count = 2 + (Math.random() > 0.45 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const goLeft = Math.random() > 0.35;
      const speedX = (goLeft ? -1 : 1) * (4.2 + Math.random() * 3.2);
      const speedY = 1.6 + Math.random() * 2.2;
      miniMeteorsRef.current.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 18,
        vx: speedX,
        vy: speedY,
        len: 30 + Math.random() * 26,
        alpha: 0.96,
        color: meteorPalette[i % meteorPalette.length],
        width: 1.5,
      });
    }

    // 柔和散开的微小星尘点
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
      const spd = 0.8 + Math.random() * 1.4;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        alpha: 0.9,
        size: 1.1 + Math.random() * 1.3,
        color: i % 2 === 0 ? '#FFE49B' : '#FFB8C6',
      });
    }
  }, []);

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

    const drawMeteorList = (list: ShootingStar[], decay: number, tailScale: number) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * tailScale,
          m.y - m.vy * tailScale
        );
        grad.addColorStop(0, `rgba(${m.color}, ${m.alpha})`);
        grad.addColorStop(1, `rgba(${m.color}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = m.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * tailScale, m.y - m.vy * tailScale);
        ctx.stroke();

        // 流星头部微光点
        ctx.fillStyle = `rgba(${m.color}, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.width * 0.9, 0, Math.PI * 2);
        ctx.fill();

        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= decay;
        if (m.alpha <= 0 || m.x < -80 || m.x > width + 80 || m.y > height + 80) {
          list.splice(i, 1);
        }
      }
    };

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000;

      // 阶段编排：0~1.0s 散落闪烁 -> 1.0~5.6s 汇聚「陆 诗 晴」 -> 5.6s 后化作巨大脉动爱心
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

      // 2. 偶尔划过的自然流星 + 触碰触发的迷你流星
      if (!reduced && Math.random() < 0.012 && meteors.length < 2) {
        meteors.push({
          x: width * (0.25 + Math.random() * 0.7),
          y: height * (0.04 + Math.random() * 0.22),
          vx: -5.5 - Math.random() * 3,
          vy: 2.6 + Math.random() * 1.6,
          len: 52 + Math.random() * 36,
          alpha: 0.95,
          color: '255, 249, 232',
          width: 1.8,
        });
      }
      drawMeteorList(meteors, 0.018, 8);
      drawMeteorList(miniMeteorsRef.current, 0.028, 6.2);

      // 3. 轻触星空的同心光晕涟漪与散落星尘
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.095 + 0.45;
        rp.alpha -= 0.022;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.alpha -= 0.03;
        if (sp.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. 星辰粒子编队（「陆 诗 晴」 -> 巨大脉动爱心）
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
        onClick={(e) => spawnSkyTouchMagic(e.clientX, e.clientY)}
      />

      <div className="act-inner-scroll starfield-scroll">
        <header className="act-topbar is-dark-top">
          <button type="button" className="act-back-pill is-night" onClick={onBack}>
            ← 回到小窝
          </button>
          <span className="act-chapter-tag is-star">
            {morphLabel === 'name' ? '✦ 星星拼出了你的名字 ✦' : '✦ 写给陆诗晴的星空 ✦'}
          </span>
          <span className="act-topbar-spacer" />
        </header>

        {/* 为上方「陆 诗 晴」-> 巨大星光爱心粒子奇观留出干净通透的观星天幕，轻点任意处绽放涟漪与流星 */}
        <div
          className="starfield-sky-window"
          onClick={(e) => spawnSkyTouchMagic(e.clientX, e.clientY)}
          title="轻点夜空任意处许愿，会绽放星光涟漪与迷你流星"
        >
          <div className="starfield-sky-controls">
            <span className="starfield-tap-tip">轻点夜空放飞迷你流星</span>
            <button
              type="button"
              className="starfield-replay-pill"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playMagicChime();
                setReplaySeed((s) => s + 1);
              }}
            >
              ✦ 重看星辰汇聚
            </button>
          </div>
        </div>

        {/* 弯弯月亮上：小鸭子「嘎嘎」水彩背影 + 代表陆诗晴的白色小兔子背影一起看星星 */}
        <motion.section
          className="moon-couple-stage"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.4 }}
          aria-label="小鸭子嘎嘎和白色小兔子坐在月亮上背对着屏幕一起看星星"
        >
          <div className="moon-companions">
            <motion.img
              src="./assets/images/duck-back.png"
              alt="穿小雨衣、露着蓬松小尾巴的小鸭子嘎嘎背影"
              className="moon-duck-back"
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
            回到雨夜小窝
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

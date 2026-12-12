import React, { useEffect, useRef } from 'react';

interface RainCanvasProps {
  intensity?: 'light' | 'medium';
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  opacity: number;
  width: number;
  wind: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
}

/**
 * 细腻三层景深水彩细雨与地面水洼涟漪 Canvas
 * 自动适配高清 DPR、支持 prefers-reduced-motion，并在页面隐藏时暂停渲染防止手机发热
 */
export const RainCanvas: React.FC<RainCanvasProps> = ({ intensity = 'medium' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let drops: Drop[] = [];
    const ripples: Ripple[] = [];

    const resize = () => {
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

      const count = reducedMotion ? 16 : intensity === 'medium' ? 42 : 24;
      drops = Array.from({ length: count }, (_, idx) => {
        const layer = idx % 3; // 0 远景, 1 中景, 2 近景
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          len: layer === 0 ? 10 + Math.random() * 6 : layer === 1 ? 14 + Math.random() * 8 : 20 + Math.random() * 10,
          speed: layer === 0 ? 2.4 + Math.random() * 1.1 : layer === 1 ? 3.8 + Math.random() * 1.4 : 5.2 + Math.random() * 1.6,
          opacity: layer === 0 ? 0.16 : layer === 1 ? 0.25 : 0.34,
          width: layer === 0 ? 0.85 : layer === 1 ? 1.1 : 1.35,
          wind: -0.45 - layer * 0.18,
        };
      });
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      for (const d of drops) {
        ctx.strokeStyle = `rgba(122, 148, 178, ${d.opacity})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.wind * 3, d.y + d.len);
        ctx.stroke();
      }
    };

    if (reducedMotion) {
      drawStatic();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let isVisible = !document.hidden;
    const onVisChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisChange);

    const render = () => {
      if (isVisible) {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';

        for (const d of drops) {
          ctx.strokeStyle = `rgba(126, 151, 180, ${d.opacity})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.wind * 3.2, d.y + d.len);
          ctx.stroke();

          d.x += d.wind;
          d.y += d.speed;

          if (d.y > height * 0.96 || d.x < -20) {
            // 在画面底部水洼小路区域偶尔激起轻柔小涟漪
            if (d.y > height * 0.78 && Math.random() < 0.22 && ripples.length < 10) {
              ripples.push({
                x: d.x,
                y: height * (0.82 + Math.random() * 0.15),
                radius: 2,
                maxRadius: 11 + Math.random() * 8,
                opacity: 0.32,
              });
            }
            d.y = -d.len - Math.random() * 40;
            d.x = Math.random() * (width + 40);
          }
        }

        // 绘制水洼涟漪
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          ctx.strokeStyle = `rgba(255, 249, 242, ${r.opacity})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.36, 0, 0, Math.PI * 2);
          ctx.stroke();

          r.radius += 0.34;
          r.opacity -= 0.011;
          if (r.opacity <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1);
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 4,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    />
  );
};

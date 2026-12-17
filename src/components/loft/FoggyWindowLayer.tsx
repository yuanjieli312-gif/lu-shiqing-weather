import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { LoftWeather } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

interface FoggyWindowLayerProps {
  weather: LoftWeather;
  onSelectWeather: (weather: LoftWeather) => void;
  onFogRevealed: () => void;
}

const WEATHER_OPTIONS: Array<{ id: LoftWeather; icon: string; label: string }> = [
  { id: 'rainy', icon: '🌧️', label: '雨夜' },
  { id: 'cloudy', icon: '⛅', label: '多云' },
  { id: 'sunny', icon: '☀️', label: '放晴' },
  { id: 'starry', icon: '🌌', label: '星夜' },
];

/**
 * 阁楼拱形窗层：
 * 1. 窗外实时同步天气（细雨 / 柔云 / 金色阳光 / 闪烁星河）
 * 2. 雨天时玻璃自带水雾 Canvas，可用手指直接擦开雾气，显露出手写悄悄话
 */
export const FoggyWindowLayer: React.FC<FoggyWindowLayerProps> = ({
  weather,
  onSelectWeather,
  onFogRevealed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const wipedSamplesRef = useRef<Set<string>>(new Set());
  const revealedOnceRef = useRef(false);

  const [fogIdx, setFogIdx] = useState(0);
  const [wipedPct, setWipedPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const fogMessages = LOVE_CONFIG.loft.fogMessages;
  const activeMessage = fogMessages[fogIdx % fogMessages.length];
  const currentWeatherMeta = WEATHER_OPTIONS.find((w) => w.id === weather) ?? WEATHER_OPTIONS[0];

  const initFogCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(140, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(218, 232, 244, 0.88)');
    grad.addColorStop(1, 'rgba(240, 234, 228, 0.82)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 细腻小水珠点缀
    for (let i = 0; i < 36; i++) {
      const rx = ((i * 37) % 94) * (w / 100) + 4;
      const ry = ((i * 53) % 92) * (h / 100) + 4;
      const rad = 1 + (i % 3) * 0.7;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    wipedSamplesRef.current.clear();
    revealedOnceRef.current = false;
    setWipedPct(0);
  }, []);

  useEffect(() => {
    if (weather === 'rainy') {
      const timer = window.setTimeout(initFogCanvas, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [weather, fogIdx, initFogCanvas]);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const radius = Math.max(15, canvas.width * 0.14);

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const radial = ctx.createRadialGradient(x, y, radius * 0.25, x, y, radius);
    radial.addColorStop(0, 'rgba(0,0,0,1)');
    radial.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 以 6×8 网格统计大致擦开比例
    const gx = Math.min(5, Math.max(0, Math.floor((x / canvas.width) * 6)));
    const gy = Math.min(7, Math.max(0, Math.floor((y / canvas.height) * 8)));
    wipedSamplesRef.current.add(`${gx},${gy}`);
    const pct = Math.min(100, Math.round((wipedSamplesRef.current.size / 30) * 100));
    setWipedPct(pct);

    if (pct >= 45 && !revealedOnceRef.current) {
      revealedOnceRef.current = true;
      soundEngine.playMagicChime();
      onFogRevealed();
    }
  };

  return (
    <>
      <div className={`loft-window-frame is-${weather}`} aria-label="阁楼拱形玻璃窗">
        {/* 窗外天气大气层 */}
        <div className="loft-window-sky" aria-hidden="true">
          {weather === 'rainy' && (
            <div className="loft-window-rain-drops">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="loft-win-drop"
                  style={{
                    left: `${6 + ((i * 7.2) % 88)}%`,
                    animationDuration: `${0.9 + (i % 4) * 0.2}s`,
                    animationDelay: `${(i % 5) * 0.16}s`,
                  }}
                />
              ))}
            </div>
          )}

          {weather === 'cloudy' && (
            <div className="loft-window-clouds">
              <span className="loft-win-cloud c1" />
              <span className="loft-win-cloud c2" />
            </div>
          )}

          {weather === 'sunny' && (
            <div className="loft-window-sun">
              <span className="loft-sun-beam" />
              <span className="loft-sun-petal p1">✿</span>
              <span className="loft-sun-petal p2">✿</span>
            </div>
          )}

          {weather === 'starry' && (
            <div className="loft-window-stars">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="loft-win-star"
                  style={{
                    left: `${10 + ((i * 19) % 80)}%`,
                    top: `${12 + ((i * 23) % 72)}%`,
                    animationDelay: `${(i % 4) * 0.55}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* 擦开水雾后显示的隐藏文字 */}
        {weather === 'rainy' && (
          <div className="loft-fog-secret-msg" aria-hidden={wipedPct < 20}>
            <span>{activeMessage}</span>
          </div>
        )}

        {/* 手指可擦除的玻璃水雾层 */}
        {weather === 'rainy' && (
          <canvas
            ref={canvasRef}
            className="loft-fog-canvas"
            onPointerDown={(e) => {
              e.stopPropagation();
              drawingRef.current = true;
              (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
              eraseAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              eraseAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
            }}
            onClick={(e) => e.stopPropagation()}
          />
        )}

        {weather === 'rainy' && wipedPct < 14 && (
          <div className="loft-fog-hint-badge" aria-hidden="true">
            ✨ 擦擦玻璃雾气
          </div>
        )}

        {weather === 'rainy' && wipedPct >= 42 && (
          <button
            type="button"
            className="loft-refog-btn"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playSoftClick();
              setFogIdx((n) => n + 1);
            }}
          >
            💨 再哈一口气
          </button>
        )}
      </div>

      {/* 窗台天气切换小胶囊（双人实时同步） */}
      <div className="loft-window-weather-wrap" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="loft-window-weather-pill"
          onClick={() => {
            soundEngine.playSoftClick();
            setMenuOpen((o) => !o);
          }}
        >
          <span>{currentWeatherMeta.icon}</span>
          <span>{currentWeatherMeta.label}</span>
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="loft-weather-popover"
              initial={{ opacity: 0, y: -6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.94 }}
            >
              {WEATHER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`loft-weather-opt ${weather === opt.id ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    onSelectWeather(opt.id);
                    setMenuOpen(false);
                  }}
                >
                  <span>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

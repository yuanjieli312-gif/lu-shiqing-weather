import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { CompactStroke, LoftDoodleItem, quantizeDoodleStrokes } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

export const DOODLE_PALETTE = [
  '#59473F', // 深咖啡线条
  '#E86A82', // 樱桃粉
  '#6DA5D9', // 天空蓝
  '#E6A832', // 鹅黄暖阳
  '#9B89CC', // 薰衣草紫
  '#74A372', // 抹茶绿
];

const WIDTH_MAP: Record<number, number> = { 1: 3, 2: 5.5, 3: 9 };

function pointsToSvgPath(pts: number[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0]} ${pts[1]}`;
  for (let i = 2; i < pts.length; i += 2) {
    d += ` L ${pts[i]} ${pts[i + 1]}`;
  }
  return d;
}

/**
 * 轻量矢量预览组件：把双人同步的紧凑画笔坐标实时还原在墙壁画框和画廊里
 */
export const DoodlePreviewSvg: React.FC<{
  strokes: CompactStroke[];
  className?: string;
}> = ({ strokes, className }) => (
  <svg
    viewBox="0 0 280 220"
    className={className}
    fill="none"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
  >
    <rect width="280" height="220" fill="#FFFDF8" />
    {strokes.map((s, idx) => {
      const color = DOODLE_PALETTE[s.c] ?? DOODLE_PALETTE[0];
      const sw = WIDTH_MAP[s.w] ?? 5.5;
      if (s.p.length === 2) {
        return <circle key={idx} cx={s.p[0]} cy={s.p[1]} r={sw / 2} fill={color} />;
      }
      return (
        <path
          key={idx}
          d={pointsToSvgPath(s.p)}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    })}
  </svg>
);

interface CoopDoodlePadProps {
  doodles: LoftDoodleItem[];
  onPublishDoodle: (title: string, strokes: CompactStroke[]) => Promise<void>;
}

const PAD_W = 280;
const PAD_H = 220;

/**
 * 游乐场玩法 3：《双人实时画板 · 挂上阁楼墙》
 * 用手指画一幅小画，压缩编码后实时同步到对方手机，并直接挂上小屋墙面的木框里！
 */
export const CoopDoodlePad: React.FC<CoopDoodlePadProps> = ({ doodles, onPublishDoodle }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<CompactStroke[]>([]);
  const activeStrokeRef = useRef<CompactStroke | null>(null);
  const promptIdxRef = useRef(0);

  const [colorIdx, setColorIdx] = useState(1);
  const [brushSize, setBrushSize] = useState<1 | 2 | 3>(2);
  const [strokeCount, setStrokeCount] = useState(0);
  const [title, setTitle] = useState(LOVE_CONFIG.loft.arcade.doodlePrompts[0]);
  const [publishing, setPublishing] = useState(false);
  const [publishedTip, setPublishedTip] = useState(false);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, PAD_W, PAD_H);

    // 淡奶油点阵参考点
    ctx.fillStyle = 'rgba(132, 155, 181, 0.14)';
    for (let x = 20; x < PAD_W; x += 24) {
      for (let y = 20; y < PAD_H; y += 24) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const drawOne = (s: CompactStroke) => {
      const color = DOODLE_PALETTE[s.c] ?? DOODLE_PALETTE[0];
      const sw = WIDTH_MAP[s.w] ?? 5.5;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = sw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (s.p.length === 2) {
        ctx.beginPath();
        ctx.arc(s.p[0], s.p[1], sw / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(s.p[0], s.p[1]);
      for (let i = 2; i < s.p.length; i += 2) {
        ctx.lineTo(s.p[i], s.p[i + 1]);
      }
      ctx.stroke();
    };

    for (const s of strokesRef.current) drawOne(s);
    if (activeStrokeRef.current) drawOne(activeStrokeRef.current);
  };

  useEffect(() => {
    redrawCanvas();
  }, []);

  const toLocalCoords = (clientX: number, clientY: number): [number, number] => {
    const canvas = canvasRef.current;
    if (!canvas) return [0, 0];
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(PAD_W, Math.round(((clientX - rect.left) / rect.width) * PAD_W)));
    const y = Math.max(0, Math.min(PAD_H, Math.round(((clientY - rect.top) / rect.height) * PAD_H)));
    return [x, y];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    const [x, y] = toLocalCoords(e.clientX, e.clientY);
    activeStrokeRef.current = { c: colorIdx, w: brushSize, p: [x, y] };
    redrawCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    const [x, y] = toLocalCoords(e.clientX, e.clientY);
    const pts = activeStrokeRef.current.p;
    const lx = pts[pts.length - 2];
    const ly = pts[pts.length - 1];
    if ((x - lx) * (x - lx) + (y - ly) * (y - ly) >= 9) {
      pts.push(x, y);
      redrawCanvas();
    }
  };

  const commitStroke = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    soundEngine.playSoftClick();
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redrawCanvas();
  };

  const handleClear = () => {
    soundEngine.playSoftClick();
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    redrawCanvas();
  };

  const handleRandomPrompt = () => {
    soundEngine.playSoftBoing();
    const list = LOVE_CONFIG.loft.arcade.doodlePrompts;
    promptIdxRef.current = (promptIdxRef.current + 1) % list.length;
    setTitle(list[promptIdxRef.current]);
  };

  const handlePublish = async () => {
    if (strokeCount === 0 || publishing) return;
    setPublishing(true);
    try {
      const compact = quantizeDoodleStrokes(strokesRef.current);
      await onPublishDoodle(title.trim() || '阁楼涂鸦', compact);
      soundEngine.playMagicChime();
      setPublishedTip(true);
      window.setTimeout(() => setPublishedTip(false), 2600);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="doodle-pad-wrap">
      <div className="doodle-prompt-bar">
        <input
          type="text"
          className="doodle-title-input"
          value={title}
          maxLength={32}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="给这幅画起个名字…"
        />
        <button type="button" className="doodle-dice-btn" onClick={handleRandomPrompt}>
          🎲 换个题
        </button>
      </div>

      <div className="doodle-canvas-frame">
        <canvas
          ref={canvasRef}
          width={PAD_W}
          height={PAD_H}
          className="doodle-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={commitStroke}
          onPointerCancel={commitStroke}
        />
      </div>

      <div className="doodle-toolbar">
        <div className="doodle-colors" role="group" aria-label="选择画笔颜色">
          {DOODLE_PALETTE.map((hex, idx) => (
            <button
              key={hex}
              type="button"
              className={`doodle-color-dot ${colorIdx === idx ? 'is-active' : ''}`}
              style={{ backgroundColor: hex }}
              onClick={() => {
                soundEngine.playSoftClick();
                setColorIdx(idx);
              }}
              aria-label={`画笔颜色 ${idx + 1}`}
            />
          ))}
        </div>

        <div className="doodle-tools-right">
          {([1, 2, 3] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              className={`doodle-size-btn ${brushSize === sz ? 'is-active' : ''}`}
              onClick={() => setBrushSize(sz)}
              aria-label={`笔触大小 ${sz}`}
            >
              <span style={{ width: sz * 3 + 3, height: sz * 3 + 3 }} />
            </button>
          ))}
          <button
            type="button"
            className="doodle-act-btn"
            onClick={handleUndo}
            disabled={strokeCount === 0}
          >
            撤销
          </button>
          <button
            type="button"
            className="doodle-act-btn"
            onClick={handleClear}
            disabled={strokeCount === 0}
          >
            清空
          </button>
        </div>
      </div>

      <motion.button
        type="button"
        className="doodle-publish-btn"
        whileTap={{ scale: 0.96 }}
        disabled={strokeCount === 0 || publishing}
        onClick={() => void handlePublish()}
      >
        {publishing ? '正在挂上阁楼墙…' : '📌 挂到小屋墙上（对方手机实时看见）'}
      </motion.button>

      {publishedTip && (
        <span className="doodle-published-tip">
          ✨ 已挂到小屋墙上！返回阁楼也能看见啦～
        </span>
      )}

      {doodles.length > 0 && (
        <div className="doodle-gallery">
          <div className="doodle-gallery-head">
            <span>🖼️ 阁楼墙上的双人画廊（{doodles.length} 幅）</span>
          </div>
          <div className="doodle-gallery-strip">
            {doodles.map((d) => (
              <div key={d.id} className="doodle-gallery-card">
                <DoodlePreviewSvg strokes={d.strokes} className="doodle-gallery-svg" />
                <div className="doodle-gallery-meta">
                  <span>{d.sender === 'lsq' ? '🐰' : '🐥'}</span>
                  <strong>{d.title}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

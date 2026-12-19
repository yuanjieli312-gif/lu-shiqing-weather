import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { LoftDecorId } from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

interface RoomDecorLayerProps {
  placedDecors: LoftDecorId[];
  musicOn: boolean;
  onCycleVinylTrack: () => void;
  onInteractDecor: (decorId: LoftDecorId, reaction: string) => void;
}

const DECOR_SVGS: Record<LoftDecorId, React.FC<{ musicOn?: boolean }>> = {
  bunny_plush: () => (
    <svg viewBox="0 0 64 76" fill="none" aria-hidden="true">
      <path d="M23 30C18 17 16 5 22 4C27 3 31 15 29 29" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M22 19C21 13 21 9 23 8" stroke="#FFB8C6" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M41 30C46 17 48 5 42 4C37 3 33 15 35 29" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M42 19C43 13 43 9 41 8" stroke="#FFB8C6" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="32" cy="56" rx="18" ry="15" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.1" />
      <ellipse cx="32" cy="36" rx="16" ry="13.5" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.1" />
      <circle cx="26.5" cy="35" r="2" fill="#59473F" />
      <circle cx="37.5" cy="35" r="2" fill="#59473F" />
      <ellipse cx="22.5" cy="38.5" rx="3" ry="1.8" fill="#FFB8C6" opacity="0.85" />
      <ellipse cx="41.5" cy="38.5" rx="3" ry="1.8" fill="#FFB8C6" opacity="0.85" />
      <path d="M30 38.5C31 39.8 33 39.8 34 38.5" stroke="#59473F" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 49L32 52L24 55V49ZM40 49L32 52L40 55V49Z" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.2" />
      <circle cx="32" cy="52" r="2.2" fill="#E88399" />
    </svg>
  ),
  vinyl_player: ({ musicOn }) => (
    <svg viewBox="0 0 74 56" fill="none" aria-hidden="true">
      <rect x="6" y="22" width="62" height="28" rx="6" fill="#D4A373" stroke="#59473F" strokeWidth="2.2" />
      <rect x="10" y="18" width="54" height="14" rx="4" fill="#F5DCB8" stroke="#59473F" strokeWidth="1.8" />
      <g className={musicOn ? 'decor-vinyl-disc is-spinning' : 'decor-vinyl-disc'}>
        <circle cx="32" cy="24" r="13" fill="#3D312E" stroke="#261E1C" strokeWidth="1.5" />
        <circle cx="32" cy="24" r="8.5" fill="none" stroke="#6B5C54" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="32" cy="24" r="4.2" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.2" />
      </g>
      <path d="M56 15L42 26" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="56" cy="15" r="3" fill="#FFE49B" stroke="#59473F" strokeWidth="1.4" />
      <circle cx="56" cy="40" r="3.2" fill="#FFE49B" stroke="#59473F" strokeWidth="1.3" />
    </svg>
  ),
  fairy_garland: () => (
    <svg viewBox="0 0 360 66" fill="none" aria-hidden="true">
      <path d="M6 12C96 52 264 52 354 12" stroke="#7A563E" strokeWidth="2.8" strokeLinecap="round" />
      {[
        { x: 46, y: 26, kind: 'star' },
        { x: 102, y: 38, kind: 'moon' },
        { x: 158, y: 44, kind: 'star' },
        { x: 214, y: 43, kind: 'star' },
        { x: 270, y: 35, kind: 'moon' },
        { x: 318, y: 22, kind: 'star' },
      ].map((p, idx) => (
        <g key={idx} className={`decor-garland-bulb b${idx % 3}`}>
          <circle cx={p.x} cy={p.y} r="13" fill="#FFE49B" opacity="0.28" />
          {p.kind === 'moon' ? (
            <path
              d={`M${p.x + 3} ${p.y - 6}C${p.x - 4} ${p.y - 5} ${p.x - 4} ${p.y + 5} ${p.x + 3} ${p.y + 6}C${p.x - 6} ${p.y + 8} ${p.x - 9} ${p.y - 7} ${p.x + 3} ${p.y - 6}Z`}
              fill="#FFF2B8"
              stroke="#B58024"
              strokeWidth="1.1"
            />
          ) : (
            <path
              d={`M${p.x} ${p.y - 7}L${p.x + 2.2} ${p.y - 2}L${p.x + 7} ${p.y}L${p.x + 2.2} ${p.y + 2}L${p.x} ${p.y + 7}L${p.x - 2.2} ${p.y + 2}L${p.x - 7} ${p.y}L${p.x - 2.2} ${p.y - 2}Z`}
              fill="#FFF4C2"
              stroke="#B58024"
              strokeWidth="1.1"
            />
          )}
        </g>
      ))}
    </svg>
  ),
  sakura_vase: () => (
    <svg viewBox="0 0 64 78" fill="none" aria-hidden="true">
      <path d="M32 48C32 32 22 22 14 14" stroke="#7A5645" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M32 48C34 30 44 20 52 12" stroke="#7A5645" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="14" r="6" fill="#FFB8C6" stroke="#D66B84" strokeWidth="1.2" />
      <circle cx="24" cy="22" r="5" fill="#FFD1DC" stroke="#D66B84" strokeWidth="1.1" />
      <circle cx="48" cy="14" r="6.2" fill="#FFB8C6" stroke="#D66B84" strokeWidth="1.2" />
      <circle cx="40" cy="26" r="5.2" fill="#FFC4D2" stroke="#D66B84" strokeWidth="1.1" />
      <circle cx="32" cy="16" r="5.4" fill="#FFE0E8" stroke="#D66B84" strokeWidth="1.1" />
      <path
        d="M22 46H42L46 68C46 72 42 74 32 74C22 74 18 72 18 68L22 46Z"
        fill="#D6ECFA"
        fillOpacity="0.82"
        stroke="#59473F"
        strokeWidth="2"
      />
      <ellipse cx="32" cy="46" rx="10" ry="2.8" fill="#FFF9F2" stroke="#59473F" strokeWidth="1.6" />
    </svg>
  ),
  cozy_teepee: () => (
    <svg viewBox="0 0 96 106" fill="none" aria-hidden="true">
      <path d="M36 6L62 96M60 6L34 96" stroke="#9B7250" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M48 16L14 96H82L48 16Z" fill="#FFF6E8" stroke="#59473F" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M48 16L24 96H39L48 16ZM48 16L57 96H72L48 16Z" fill="#FFD6DF" opacity="0.72" />
      <path d="M48 50L34 96H62L48 50Z" fill="#C7A894" opacity="0.52" stroke="#59473F" strokeWidth="1.6" />
      <circle cx="48" cy="14" r="4" fill="#FFE49B" stroke="#59473F" strokeWidth="1.4" />
    </svg>
  ),
  star_projector: () => (
    <svg viewBox="0 0 60 66" fill="none" aria-hidden="true">
      <ellipse cx="30" cy="56" rx="22" ry="6" fill="#C8B6FF" stroke="#59473F" strokeWidth="2" />
      <path d="M12 52C12 30 20 18 30 18C40 18 48 30 48 52H12Z" fill="#E8E0FF" stroke="#59473F" strokeWidth="2.1" />
      <path d="M30 28L32 34L38 36L32 38L30 44L28 38L22 36L28 34L30 28Z" fill="#FFE49B" stroke="#C7922E" strokeWidth="1.2" />
      <circle cx="21" cy="40" r="2.2" fill="#FFB8C6" />
      <circle cx="40" cy="40" r="2.2" fill="#B8DFFF" />
    </svg>
  ),
};

export const DecorItemSvg: React.FC<{ id: LoftDecorId; musicOn?: boolean; className?: string }> = ({
  id,
  musicOn,
  className,
}) => {
  const Renderer = DECOR_SVGS[id];
  return (
    <span className={className ? `decor-item-svg ${className}` : 'decor-item-svg'}>
      <Renderer musicOn={musicOn} />
    </span>
  );
};

/**
 * 阁楼实景装修层：把用星星糖解锁并摆放的 6 件互动家具实时呈现在小屋中
 */
export const RoomDecorLayer: React.FC<RoomDecorLayerProps> = ({
  placedDecors,
  musicOn,
  onCycleVinylTrack,
  onInteractDecor,
}) => {
  const [sakuraBurstId, setSakuraBurstId] = useState<number | null>(null);
  const [bunnyHopKey, setBunnyHopKey] = useState(0);
  const [garlandFlash, setGarlandFlash] = useState(false);

  const has = (id: LoftDecorId) => placedDecors.includes(id);

  const getReaction = (id: LoftDecorId) =>
    LOVE_CONFIG.loft.decorCatalog.find((d) => d.id === id)?.duckReaction ?? '新家具好可爱嘎！';

  return (
    <div className="loft-decor-layer" aria-label="已摆放的星星糖小屋装饰">
      {/* 星空投影天花板柔光层 */}
      <AnimatePresence>
        {has('star_projector') && (
          <motion.div
            key="proj-sky"
            className="decor-projector-projection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          >
            <span className="proj-star s1">✦</span>
            <span className="proj-star s2">✧</span>
            <span className="proj-star s3">✦</span>
            <span className="proj-star s4">⋆</span>
            <span className="proj-lsq">LSQ ♥</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. 屋檐星月暖光串灯 */}
      <AnimatePresence>
        {has('fairy_garland') && (
          <motion.button
            key="fairy_garland"
            type="button"
            className={`decor-spot-garland ${garlandFlash ? 'is-sparkle' : ''}`}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playMagicChime();
              setGarlandFlash(true);
              window.setTimeout(() => setGarlandFlash(false), 900);
              onInteractDecor('fairy_garland', getReaction('fairy_garland'));
            }}
            aria-label="轻点星月串灯闪烁"
          >
            <DecorItemSvg id="fairy_garland" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2. 拱形窗台小白兔玩偶 */}
      <AnimatePresence>
        {has('bunny_plush') && (
          <motion.button
            key={`bunny-${bunnyHopKey}`}
            type="button"
            className="decor-spot-bunny"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.48 }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPopHeart();
              setBunnyHopKey((k) => k + 1);
              onInteractDecor('bunny_plush', getReaction('bunny_plush'));
            }}
            aria-label="轻点窗台小白兔玩偶"
          >
            <DecorItemSvg id="bunny_plush" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 3. 右侧矮柜复古黑胶唱片机（点击切换 3 首旋律） */}
      <AnimatePresence>
        {has('vinyl_player') && (
          <motion.button
            key="vinyl_player"
            type="button"
            className="decor-spot-vinyl"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.stopPropagation();
              onCycleVinylTrack();
              onInteractDecor('vinyl_player', getReaction('vinyl_player'));
            }}
            aria-label="点击复古黑胶唱片机切换旋律"
          >
            <DecorItemSvg id="vinyl_player" musicOn={musicOn} />
            {musicOn && (
              <span className="decor-vinyl-note" aria-hidden="true">
                ♪
              </span>
            )}
            <span className="decor-spot-label">换曲</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* 4. 右侧矮柜樱花枝玻璃瓶（点击洒樱花瓣雨） */}
      <AnimatePresence>
        {has('sakura_vase') && (
          <motion.button
            key="sakura_vase"
            type="button"
            className="decor-spot-sakura"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPopHeart();
              const id = Date.now();
              setSakuraBurstId(id);
              window.setTimeout(() => setSakuraBurstId(null), 2600);
              onInteractDecor('sakura_vase', getReaction('sakura_vase'));
            }}
            aria-label="点击樱花花瓶撒下樱花雨"
          >
            <DecorItemSvg id="sakura_vase" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 5. 墙角奶油小帐篷 */}
      <AnimatePresence>
        {has('cozy_teepee') && (
          <motion.button
            key="cozy_teepee"
            type="button"
            className="decor-spot-teepee"
            initial={{ opacity: 0, y: 12, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playSoftBoing();
              onInteractDecor('cozy_teepee', getReaction('cozy_teepee'));
            }}
            aria-label="点击奶油小帐篷招呼小鸭"
          >
            <DecorItemSvg id="cozy_teepee" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 6. 星空投影小夜灯底座 */}
      <AnimatePresence>
        {has('star_projector') && (
          <motion.button
            key="star_projector"
            type="button"
            className="decor-spot-projector"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.92 }}
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playMagicChime();
              onInteractDecor('star_projector', getReaction('star_projector'));
            }}
            aria-label="轻点星空投影小夜灯"
          >
            <DecorItemSvg id="star_projector" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 樱花花瓣飘落特效 */}
      <AnimatePresence>
        {sakuraBurstId && (
          <div key={sakuraBurstId} className="decor-sakura-rain" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <motion.span
                key={i}
                className="decor-sakura-petal"
                style={{ left: `${14 + i * 7.8}%` }}
                initial={{ y: 180, opacity: 0, rotate: 0 }}
                animate={{
                  y: 620,
                  x: (i % 2 === 0 ? -1 : 1) * 28,
                  opacity: [0, 1, 1, 0],
                  rotate: 220,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.1 + (i % 3) * 0.25, delay: i * 0.08, ease: 'easeIn' }}
              >
                🌸
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

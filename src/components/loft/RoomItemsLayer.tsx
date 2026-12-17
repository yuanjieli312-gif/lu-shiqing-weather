import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { LoftActiveTreat, LoftTreatId } from '../../services/loftSync';

interface RoomItemsLayerProps {
  items: LoftActiveTreat[];
  onInspectTreat: (treat: LoftActiveTreat, slotCoords: { x: number; y: number }, reaction: string) => void;
}

const SLOT_COORDS: Record<0 | 1 | 2, { x: number; y: number }> = {
  0: { x: 31, y: 49 }, // 左手书桌靠右角
  1: { x: 26, y: 80.5 }, // 地毯左前方
  2: { x: 74, y: 79.5 }, // 地毯右前方
};

const TreatPropSvg: React.FC<{ itemId: LoftTreatId }> = ({ itemId }) => {
  switch (itemId) {
    case 'milktea':
      return (
        <svg viewBox="0 0 56 64" fill="none" aria-hidden="true">
          <path d="M33 6L29 22" stroke="#E88399" strokeWidth="4.2" strokeLinecap="round" />
          <path
            d="M14 22H42L38 56C37.5 59 35 61 32 61H24C21 61 18.5 59 18 56L14 22Z"
            fill="#F4D7B7"
            stroke="#59473F"
            strokeWidth="2.2"
          />
          <path d="M12 22H44" stroke="#59473F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M15 24H41L39.5 32C34 34 30 30 25 33C20 35 17 31 15 32V24Z" fill="#FFF9F2" />
          <circle cx="22" cy="54" r="2.6" fill="#59473F" />
          <circle cx="29" cy="55" r="2.7" fill="#59473F" />
          <circle cx="34" cy="52" r="2.3" fill="#59473F" />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 60 54" fill="none" aria-hidden="true">
          <ellipse cx="30" cy="45" rx="23" ry="6" fill="#FFF9F2" stroke="#59473F" strokeWidth="2" />
          <path d="M15 28H45V43H15V28Z" fill="#FFE6EA" stroke="#59473F" strokeWidth="2" />
          <path d="M14 28C18 20 42 20 46 28H14Z" fill="#FFFDF9" stroke="#59473F" strokeWidth="2" />
          <path d="M29 12C26 12 24 16 25 20C27 22 31 22 33 20C34 16 32 12 29 12Z" fill="#E86A82" stroke="#59473F" strokeWidth="1.6" />
          <path d="M29 10L31 13" stroke="#7EA47C" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'milk':
      return (
        <svg viewBox="0 0 58 58" fill="none" aria-hidden="true">
          <path d="M22 14C20 10 24 7 22 3" stroke="#FFF9F2" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <path d="M32 12C30 8 34 5 32 2" stroke="#FFF9F2" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <path d="M40 28C46 28 48 33 47 37C46 41 42 42 38 41" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 22H40L37.5 48C37 51 34.5 53 31.5 53H22.5C19.5 53 17 51 16.5 48L14 22Z" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.2" />
          <path d="M27 42C24 39.5 22 37.5 22.5 35.5C23 33.8 25.4 33.5 27 35.2C28.6 33.5 31 33.8 31.5 35.5C32 37.5 30 39.5 27 42Z" fill="#FFB8C6" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 58 64" fill="none" aria-hidden="true">
          <path d="M22 32L29 58L36 32H22Z" fill="#D8CCFF" stroke="#59473F" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="23" cy="24" r="7" fill="#FFF9F2" stroke="#59473F" strokeWidth="1.7" />
          <circle cx="23" cy="24" r="2.8" fill="#FFE49B" />
          <circle cx="35" cy="25" r="7" fill="#FFF9F2" stroke="#59473F" strokeWidth="1.7" />
          <circle cx="35" cy="25" r="2.8" fill="#FFE49B" />
          <circle cx="29" cy="17" r="7.5" fill="#FFF9F2" stroke="#59473F" strokeWidth="1.7" />
          <circle cx="29" cy="17" r="3" fill="#FFB8C6" />
        </svg>
      );
    case 'pillow':
      return (
        <svg viewBox="0 0 64 48" fill="none" aria-hidden="true">
          <path
            d="M12 16C12 11 18 9 32 9C46 9 52 11 52 16C54 24 54 32 52 36C52 40 46 42 32 42C18 42 12 40 12 36C10 32 10 24 12 16Z"
            fill="#FFD1DC"
            stroke="#59473F"
            strokeWidth="2.1"
          />
          <path d="M24 25C25.5 23 28 23 29 25M35 25C36 23 38.5 23 40 25" stroke="#59473F" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M29.5 29C31 30.5 33 30.5 34.5 29" stroke="#D66B84" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'candle':
    default:
      return (
        <svg viewBox="0 0 54 62" fill="none" aria-hidden="true">
          <ellipse cx="27" cy="14" rx="12" ry="10" fill="#FFE49B" opacity="0.45" />
          <path d="M27 7C27 7 31 12 31 15.5C31 17.8 29.2 19.5 27 19.5C24.8 19.5 23 17.8 23 15.5C23 12 27 7 27 7Z" fill="#FFBE55" stroke="#C77B22" strokeWidth="1.4" />
          <rect x="16" y="25" width="22" height="30" rx="5" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.1" />
          <rect x="18" y="34" width="18" height="11" rx="3" fill="#FFE49B" opacity="0.65" />
        </svg>
      );
  }
};

/**
 * 双人实时投喂物品陈列层：双方放置的奶茶、小蛋糕、雏菊等会实时出现在书桌和地毯上
 */
export const RoomItemsLayer: React.FC<RoomItemsLayerProps> = ({ items, onInspectTreat }) => {
  return (
    <div className="loft-items-layer" aria-label="小屋实时放置的甜品与小物">
      <AnimatePresence>
        {items.map((item) => {
          const coords = SLOT_COORDS[item.slot];
          const meta = LOVE_CONFIG.loft.treats.find((t) => t.id === item.itemId);
          return (
            <motion.button
              key={item.id}
              type="button"
              className="loft-placed-item"
              style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
              initial={{ opacity: 0, y: -16, scale: 0.55 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                onInspectTreat(
                  item,
                  coords,
                  meta?.duckReaction ?? '哇，谢谢放进小窝的好吃的嘎！'
                );
              }}
              aria-label={`${item.sender === 'lsq' ? '陆诗晴' : '小鸭'}放的${meta?.label ?? '礼物'}`}
            >
              <span className="loft-placed-tag">
                {item.sender === 'lsq' ? '诗晴放的' : '小鸭放的'}
              </span>
              <div className="loft-placed-svg">
                <TreatPropSvg itemId={item.itemId} />
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

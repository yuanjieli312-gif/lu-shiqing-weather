import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

/** 手绘樱花粉小爱心 */
export const HandDrawnHeartIcon: React.FC<IconProps & { filled?: boolean }> = ({
  size = 16,
  filled = true,
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 20.2C11.4 19.7 4.4 14.5 3.6 9.5C3.1 6.4 5.4 4.1 8.2 4.3C10 4.4 11.3 5.5 12 6.8C12.7 5.5 14 4.4 15.8 4.3C18.6 4.1 20.9 6.4 20.4 9.5C19.6 14.5 12.6 19.7 12 20.2Z"
      fill={filled ? '#FFB8C6' : 'none'}
      stroke="#D66B84"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** 手绘八音盒音乐图标 */
export const MusicNoteIcon: React.FC<IconProps & { muted?: boolean }> = ({
  size = 17,
  muted = false,
  className,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9 17.5V6.5L19 4.5V15.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="6.8" cy="17.8" r="2.4" fill="#FFE49B" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="16.8" cy="15.8" r="2.4" fill="#FFB8C6" stroke="currentColor" strokeWidth="1.6" />
    {muted && (
      <path d="M4 4L20 20" stroke="#9E8A80" strokeWidth="1.8" strokeLinecap="round" />
    )}
  </svg>
);

/** 手绘雨后小雏菊（点击“晴”字彩蛋 & 第三幕戳破小乌云） */
export const HandDrawnFlowerIcon: React.FC<IconProps> = ({ size = 26, className }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path d="M18 19V33" stroke="#7EA47C" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M18 27C15 26 13.4 24.4 13 22.8C15.5 22.8 17.2 24.2 18 27Z" fill="#9EC19A" stroke="#59473F" strokeWidth="1.1" />
    <g fill="#FFF9F2" stroke="#59473F" strokeWidth="1.2">
      <ellipse cx="18" cy="9" rx="3.4" ry="5.2" />
      <ellipse cx="18" cy="21" rx="3.4" ry="5.2" />
      <ellipse cx="12" cy="15" rx="5.2" ry="3.4" />
      <ellipse cx="24" cy="15" rx="5.2" ry="3.4" />
      <ellipse cx="13.8" cy="10.8" rx="3.2" ry="4.4" transform="rotate(-45 13.8 10.8)" />
      <ellipse cx="22.2" cy="10.8" rx="3.2" ry="4.4" transform="rotate(45 22.2 10.8)" />
      <ellipse cx="13.8" cy="19.2" rx="3.2" ry="4.4" transform="rotate(45 13.8 19.2)" />
      <ellipse cx="22.2" cy="19.2" rx="3.2" ry="4.4" transform="rotate(-45 22.2 19.2)" />
    </g>
    <circle cx="18" cy="15" r="4" fill="#FFE49B" stroke="#59473F" strokeWidth="1.3" />
  </svg>
);

/** 手绘复古放大镜（按钮装饰） */
export const MagnifierIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.2" fill="#FFF9F2" fillOpacity="0.65" stroke="currentColor" strokeWidth="1.9" />
    <path d="M15.2 15.2L20 20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M8 8.2C8.8 7.3 10.1 7 11.2 7.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
  </svg>
);

/** 手绘小雨滴气象单图标 */
export const RainBulletinIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 15.5H17.2C19.3 15.5 21 13.9 21 11.9C21 10.1 19.7 8.6 17.9 8.3C17.3 5.8 15 4 12.2 4C9.2 4 6.8 6.2 6.5 9.1C4.5 9.4 3 11 3 13C3 14.4 4.2 15.5 7 15.5Z"
      fill="#B8DFFF"
      fillOpacity="0.7"
      stroke="#59473F"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M9 18.5L8.2 20.6M13 18.5L12.2 20.6M17 18.5L16.2 20.6" stroke="#849BB5" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** 手绘可点击背景飘动水彩云 */
export const SoftWatercolorCloudSvg: React.FC<{ width?: number }> = ({ width = 76 }) => (
  <svg width={width} height={width * 0.56} viewBox="0 0 100 56" fill="none" aria-hidden="true">
    <path
      d="M22 46H78C86.8 46 93 40.3 93 33C93 26.2 87.6 20.8 80.5 20.1C78.4 11.4 70.6 5 61 5C51.6 5 43.8 11 41.3 19.3C39.2 18.5 36.8 18.2 34.4 18.4C25.9 19 19.4 25.4 18.8 33.2C12.3 33.9 8 37.8 8 41.8C8 44.5 14.2 46 22 46Z"
      fill="#FFF9F2"
      fillOpacity="0.76"
      stroke="#849BB5"
      strokeOpacity="0.34"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

/** 重播小图标 */
export const ReplayIcon: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 12C4.5 7.86 7.86 4.5 12 4.5C15.1 4.5 17.76 6.38 18.9 9.06M19.5 12C19.5 16.14 16.14 19.5 12 19.5C9.24 19.5 6.84 18 5.54 15.76"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path d="M19.2 5.2V9.3H15.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 手绘传话筒小信封图标（打开双人实时悄悄话墙） */
export const WhisperEnvelopeIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="3" fill="#FFF9F2" stroke="currentColor" strokeWidth="1.7" />
    <path d="M4 7.5L12 13L20 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M12 12.6C11.7 12.3 9.7 10.9 9.5 9.6C9.4 8.8 10 8.2 10.8 8.3C11.3 8.3 11.7 8.6 12 9.1C12.3 8.6 12.7 8.3 13.2 8.3C14 8.2 14.6 8.8 14.5 9.6C14.3 10.9 12.3 12.3 12 12.6Z"
      fill="#FFB8C6"
      stroke="#D66B84"
      strokeWidth="1"
    />
  </svg>
);

/** 手绘绘本书签缎带图标（章节速览抽屉入口） */
export const BookmarkRibbonIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6.5 4.5C6.5 3.7 7.2 3 8 3H16C16.8 3 17.5 3.7 17.5 4.5V20.5L12 16.8L6.5 20.5V4.5Z"
      fill="#FFE49B"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="M10 8.5H14" stroke="#D66B84" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** 水彩彩铅质感复古黄铜扳手（开场小鸭子不小心拿反了：U形开口握在翅尖，圆柄朝外去够检测仪） */
export const BackwardsWrenchSvg: React.FC<{ width?: number; className?: string }> = ({
  width = 48,
  className,
}) => (
  <svg width={width} height={width * 0.52} viewBox="0 0 64 34" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 12.5C7 8 12.5 6.5 17.5 8.8L21.5 11.2H54C57.5 11.2 60 13.7 60 17C60 20.3 57.5 22.8 54 22.8H21.5L17.5 25.2C12.5 27.5 7 26 5 21.5L11.5 19.2C13 18.6 13.8 17.8 13.8 17C13.8 16.2 13 15.4 11.5 14.8L5 12.5Z"
      fill="#DFC085"
      stroke="#6C523E"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <circle cx="53.5" cy="17" r="2.6" fill="#FFF9F2" stroke="#6C523E" strokeWidth="1.6" />
    <path d="M24 15H46" stroke="#FFF4D4" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
  </svg>
);

/** 手绘水彩感小汗珠（紧张/心虚细节） */
export const SweatDropSvg: React.FC<{ size?: number; className?: string }> = ({ size = 14, className }) => (
  <svg width={size} height={size * 1.35} viewBox="0 0 16 22" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 2C8 2 14 9.5 14 14C14 17.3 11.3 20 8 20C4.7 20 2 17.3 2 14C2 9.5 8 2 8 2Z"
      fill="#CBE7FF"
      stroke="#6B839E"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M6.2 12.2C5.6 13.4 5.7 15 6.6 16" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** 小鸭扁嘴被轻轻戳到时冒出的软萌星芒与“嘎”音符 */
export const BillSparkleSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 68 38" fill="none" className={className} aria-hidden="true">
    <path d="M12 20L16 12L20 20L16 28L12 20Z" fill="#FFE49B" stroke="#E0943A" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M50 12L53 6L56 12L53 18L50 12Z" fill="#FFB8C6" stroke="#D66B84" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M29 10C32 6 38 6 41 10" stroke="#F0A948" strokeWidth="2" strokeLinecap="round" />
    <circle cx="58" cy="25" r="2.6" fill="#B8DFFF" stroke="#6B839E" strokeWidth="1.1" />
  </svg>
);

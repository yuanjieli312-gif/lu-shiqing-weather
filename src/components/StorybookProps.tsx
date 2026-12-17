import React from 'react';
import type { CouponItem } from '../config/loveConfig';

/** 第二幕：手绘木质小法槌 */
export const GavelSvg: React.FC<{ size?: number; className?: string }> = ({ size = 44, className }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M26 32L52 54" stroke="#A67652" strokeWidth="6.5" strokeLinecap="round" />
    <path d="M26 32L52 54" stroke="#59473F" strokeWidth="2.1" strokeLinecap="round" />
    <rect
      x="10"
      y="16"
      width="28"
      height="16"
      rx="5"
      transform="rotate(-38 10 16)"
      fill="#D7A77C"
      stroke="#59473F"
      strokeWidth="2.2"
    />
    <path d="M18 22L28 14" stroke="#FFF4DF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    <rect x="8" y="50" width="28" height="7" rx="3.5" fill="#C99468" stroke="#59473F" strokeWidth="2" />
  </svg>
);

/** 第二幕：巨型手绘波霸珍珠奶茶（比小鸭子还大！） */
export const GiantMilkTeaSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 130 164" fill="none" className={className} aria-hidden="true">
    {/* 宽吸管 */}
    <path d="M74 6L66 56" stroke="#FFB8C6" strokeWidth="10" strokeLinecap="round" />
    <path d="M74 6L66 56" stroke="#59473F" strokeWidth="2.1" strokeLinecap="round" />
    {/* 杯身 */}
    <path
      d="M26 50H104L92 146C91 153 85 158 78 158H52C45 158 39 153 38 146L26 50Z"
      fill="#F5DCB8"
      stroke="#59473F"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* 奶油奶盖 */}
    <path
      d="M28 52H102L99 76C90 83 80 73 68 79C56 85 45 73 31 78L28 52Z"
      fill="#FFF9F2"
      stroke="#59473F"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    {/* 穹顶杯盖 */}
    <path
      d="M24 50C24 28 42 18 65 18C88 18 106 28 106 50H24Z"
      fill="#FFF9F2"
      fillOpacity="0.62"
      stroke="#59473F"
      strokeWidth="2.2"
    />
    <rect x="20" y="46" width="90" height="8" rx="4" fill="#FFE49B" stroke="#59473F" strokeWidth="2" />
    {/* 杯身爱心标签 */}
    <rect x="40" y="92" width="50" height="26" rx="8" fill="#FFF9F2" stroke="#59473F" strokeWidth="1.6" />
    <path
      d="M65 111C64.5 110.6 58.8 106.5 58.3 102.8C58 100.5 59.7 98.8 61.8 99C63.2 99.1 64.4 100 65 101C65.6 100 66.8 99.1 68.2 99C70.3 98.8 72 100.5 71.7 102.8C71.2 106.5 65.5 110.6 65 111Z"
      fill="#FFB8C6"
      stroke="#D66B84"
      strokeWidth="1.3"
    />
    {/* 底部圆润珍珠波霸 */}
    <g fill="#59473F">
      <circle cx="48" cy="144" r="5.5" />
      <circle cx="62" cy="147" r="5.8" />
      <circle cx="77" cy="145" r="5.5" />
      <circle cx="55" cy="134" r="5.2" />
      <circle cx="70" cy="135" r="5.4" />
      <circle cx="83" cy="134" r="5" />
    </g>
  </svg>
);

/** 第三幕：手绘安全小头盔（戴在小鸭子头上解气准备，天蓝滚边+樱粉小爱心） */
export const TinyHelmetSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 96 52" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 42C12 20 28 8 48 8C68 8 84 20 84 42H12Z"
      fill="#B8DFFF"
      stroke="#59473F"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M8 42H88C90 42 91 46 87 47H9C5 46 6 42 8 42Z" fill="#FFE49B" stroke="#59473F" strokeWidth="2.2" />
    <path d="M48 8V40" stroke="#59473F" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
    <circle cx="48" cy="26" r="6" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.5" />
  </svg>
);

/** 第三幕：吹翻的透明小雨伞 */
export const FlippedUmbrellaSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 130 96" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 26C32 58 98 58 116 26C96 34 78 38 65 38C52 38 34 34 14 26Z"
      fill="#E8F3FC"
      fillOpacity="0.78"
      stroke="#59473F"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M40 33L65 56M90 33L65 56M65 24V86C65 92 55 92 55 86" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** 第三幕：手绘蓬松爆炸头（闪电吓到时） */
export const AfroHairSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 116 74" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 62C12 58 8 44 16 34C12 22 24 10 38 14C46 4 68 4 76 14C90 10 102 22 98 34C106 44 102 58 90 62C78 68 36 68 24 62Z"
      fill="#665852"
      stroke="#3D312C"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M36 28C40 22 48 22 50 28M64 26C68 20 76 22 78 28M44 42C50 38 62 38 68 42" stroke="#9B8980" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** 第三幕：超厚樱粉条纹保暖大围巾（冷静一下降雪时） */
export const CozyScarfSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 120 68" fill="none" className={className} aria-hidden="true">
    <rect x="14" y="10" width="92" height="24" rx="12" fill="#FFB8C6" stroke="#59473F" strokeWidth="2.2" />
    <path d="M32 11V33M52 11V33M72 11V33M92 11V33" stroke="#FFF9F2" strokeWidth="3" opacity="0.7" />
    <path
      d="M72 28H94L98 60L84 56L72 62L72 28Z"
      fill="#FFA8BA"
      stroke="#59473F"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M76 42H94M76 50H95" stroke="#FFF9F2" strokeWidth="2.4" opacity="0.72" />
  </svg>
);

/** 第三幕：可戳爆的飘浮委屈小乌云图标 */
export const MiniGrumpyCloudSvg: React.FC<{ width?: number; className?: string }> = ({
  width = 58,
  className,
}) => (
  <svg width={width} height={width * 0.66} viewBox="0 0 88 58" fill="none" className={className} aria-hidden="true">
    <path
      d="M20 46H68C76.2 46 82 40.6 82 33.4C82 26.8 77.2 21.6 70.6 20.8C68.6 12.2 61 6 51.6 6C42.6 6 35 11.8 32.6 19.8C30.8 19.1 28.6 18.8 26.4 19C18.4 19.6 12.2 25.8 11.8 33.4C6.4 34.4 4 38 4 41.6C4 44.4 11.6 46 20 46Z"
      fill="#AEBFD2"
      stroke="#59473F"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* 委屈小眉毛 & 鼓鼓脸蛋 */}
    <path d="M32 27L38 30M56 27L50 30" stroke="#59473F" strokeWidth="1.9" strokeLinecap="round" />
    <circle cx="35.5" cy="33.5" r="2.2" fill="#59473F" />
    <circle cx="52.5" cy="33.5" r="2.2" fill="#59473F" />
    <ellipse cx="29" cy="36.5" rx="3.4" ry="2" fill="#FFB8C6" opacity="0.85" />
    <ellipse cx="59" cy="36.5" rx="3.4" ry="2" fill="#FFB8C6" opacity="0.85" />
    <path d="M40 38C42.5 36.2 45.5 36.2 48 38" stroke="#59473F" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

/** 第四幕：温暖雨夜手绘小台灯 */
export const WarmDeskLampSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 90 120" fill="none" className={className} aria-hidden="true">
    <ellipse cx="45" cy="54" rx="38" ry="30" fill="#FFE49B" opacity="0.34" />
    <path d="M45 64V104" stroke="#8C6B54" strokeWidth="4.5" strokeLinecap="round" />
    <ellipse cx="45" cy="108" rx="22" ry="6" fill="#C99E76" stroke="#59473F" strokeWidth="2" />
    <path
      d="M22 60L31 24H59L68 60H22Z"
      fill="#FFE8AE"
      stroke="#59473F"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M25 56H65" stroke="#F0C35E" strokeWidth="3" opacity="0.7" />
    <path d="M55 60V74" stroke="#59473F" strokeWidth="1.5" />
    <circle cx="55" cy="76" r="2.8" fill="#FFE49B" stroke="#59473F" strokeWidth="1.4" />
  </svg>
);

/** 第四幕 / 第七幕：冒着热气的暖手绘牛奶杯 */
export const WarmMilkCupSvg: React.FC<{ className?: string; size?: number }> = ({ className, size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 68 68" fill="none" className={className} aria-hidden="true">
    <path d="M24 18C22 13 26 10 24 5" stroke="#FFF9F2" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
    <path d="M35 16C33 11 37 8 35 3" stroke="#FFF9F2" strokeWidth="2.2" strokeLinecap="round" opacity="0.82" />
    <path d="M48 32C55 32 58 37 57 42C56 47 51 49 46 48" stroke="#59473F" strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M16 26H48L45 54C44 58 41 60 37 60H27C23 60 20 58 19 54L16 26Z"
      fill="#FFF9F2"
      stroke="#59473F"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <ellipse cx="32" cy="26" rx="16" ry="3.8" fill="#FFFDF8" stroke="#59473F" strokeWidth="1.8" />
    <path
      d="M32 48C31.5 47.6 26.8 44.3 26.4 41.3C26.1 39.4 27.6 38 29.3 38.2C30.5 38.3 31.4 39 32 39.9C32.6 39 33.5 38.3 34.7 38.2C36.4 38 37.9 39.4 37.6 41.3C37.2 44.3 32.5 47.6 32 48Z"
      fill="#FFB8C6"
    />
  </svg>
);

/** 第五幕：8 张兑换券各自的精致手绘水彩徽章图标 */
export const CouponIconSvg: React.FC<{ iconKey: CouponItem['iconKey']; size?: number }> = ({
  iconKey,
  size = 38,
}) => {
  switch (iconKey) {
    case 'milktea':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M25 5L23 15" stroke="#E88399" strokeWidth="3" strokeLinecap="round" />
          <path d="M13 15H31L28.5 36C28.2 38 26.7 39 24.8 39H19.2C17.3 39 15.8 38 15.5 36L13 15Z" fill="#F5DCB8" stroke="#59473F" strokeWidth="1.8" />
          <path d="M11 15H33" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="19" cy="34" r="1.8" fill="#59473F" />
          <circle cx="24" cy="35" r="1.8" fill="#59473F" />
          <circle cx="22" cy="31" r="1.6" fill="#59473F" />
        </svg>
      );
    case 'hug':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M22 35C21 34 9 25.4 7.8 17.5C7 12.2 11 8.4 15.8 8.8C18.8 9 20.9 10.8 22 13C23.1 10.8 25.2 9 28.2 8.8C33 8.4 37 12.2 36.2 17.5C35 25.4 23 34 22 35Z" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.8" />
          <path d="M14 21C16 24 20 26 22 26C24 26 28 24 30 21" stroke="#FFF9F2" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'massage':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M12 30H32C35.5 30 38 27.6 38 24.5C38 21.6 35.8 19.3 32.9 19C31.8 14.5 27.7 11 22.8 11C17.4 11 13 15 12.5 20.2C9.5 20.8 7 23.2 7 26C7 28.4 9.1 30 12 30Z" fill="#D8CCFF" stroke="#59473F" strokeWidth="1.8" />
          <path d="M17 21C18 19.5 20 19.5 21 21M25 21C26 19.5 28 19.5 29 21" stroke="#59473F" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M16 35L19 33M25 35L28 33" stroke="#9B89CC" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'food':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M8 22H36C36 30.5 30 36 22 36C14 36 8 30.5 8 22Z" fill="#FFE49B" stroke="#59473F" strokeWidth="1.8" />
          <path d="M14 17C14 14 17 12 17 9M22 16C22 13 25 11 25 8M30 17C30 14 33 12 33 9" stroke="#E88399" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 36H28" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'date':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <rect x="8" y="12" width="28" height="22" rx="5" fill="#B8DFFF" stroke="#59473F" strokeWidth="1.8" />
          <path d="M15 8V14M29 8V14M8 19H36" stroke="#59473F" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 30.5C21.6 30.1 17.5 27.3 17.2 24.8C17 23.2 18.2 22 19.7 22.2C20.7 22.3 21.5 22.9 22 23.7C22.5 22.9 23.3 22.3 24.3 22.2C25.8 22 27 23.2 26.8 24.8C26.5 27.3 22.4 30.1 22 30.5Z" fill="#FFB8C6" />
        </svg>
      );
    case 'listen':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M10 26V22C10 15.4 15.4 10 22 10C28.6 10 34 15.4 34 22V26" stroke="#59473F" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="7" y="23" width="6.5" height="12" rx="3.2" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.8" />
          <rect x="30.5" y="23" width="6.5" height="12" rx="3.2" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.8" />
        </svg>
      );
    case 'story':
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M28 11C21 12 16 17.5 16 24.5C16 30.5 20.5 35.5 26.5 36C20 38 11 33.5 10 24.5C9 15.5 17 8.5 28 11Z" fill="#FFE49B" stroke="#59473F" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M31 16L32.4 19.6L36 21L32.4 22.4L31 26L29.6 22.4L26 21L29.6 19.6L31 16Z" fill="#D8CCFF" stroke="#59473F" strokeWidth="1.2" />
        </svg>
      );
    case 'ssr':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <path d="M22 6L26 16.5L37 18L28.5 25.2L30.8 36L22 30.2L13.2 36L15.5 25.2L7 18L18 16.5L22 6Z" fill="#FFE49B" stroke="#C78A22" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="22" cy="22" r="3.5" fill="#FFF9F2" />
        </svg>
      );
  }
};

/** 第六幕传说演出：手绘水彩大束鲜花 */
export const FlowerBouquetSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 130 120" fill="none" className={className} aria-hidden="true">
    <path d="M32 52L65 112L98 52L65 62L32 52Z" fill="#F3DEC2" stroke="#59473F" strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M48 78L82 78" stroke="#FFB8C6" strokeWidth="5" strokeLinecap="round" />
    <path d="M65 78C56 84 52 92 50 96M65 78C74 84 78 92 80 96" stroke="#E88399" strokeWidth="2.4" strokeLinecap="round" />
    <ellipse cx="38" cy="46" rx="11" ry="6" transform="rotate(-30 38 46)" fill="#A8CBA3" stroke="#59473F" strokeWidth="1.5" />
    <ellipse cx="92" cy="46" rx="11" ry="6" transform="rotate(30 92 46)" fill="#A8CBA3" stroke="#59473F" strokeWidth="1.5" />
    <circle cx="48" cy="40" r="13" fill="#FFB8C6" stroke="#59473F" strokeWidth="1.7" />
    <path d="M44 39C46 35 51 36 51 40C51 43 46 44 44 41" stroke="#D66B84" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="80" cy="40" r="13" fill="#FFC9D4" stroke="#59473F" strokeWidth="1.7" />
    <path d="M76 39C78 35 83 36 83 40C83 43 78 44 76 41" stroke="#D66B84" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="64" cy="28" r="15" fill="#FF9EB4" stroke="#59473F" strokeWidth="1.8" />
    <path d="M59 27C62 22 69 24 68 29C67 33 61 33 59 29" stroke="#C95672" strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="64" cy="50" r="11" fill="#FFE49B" stroke="#59473F" strokeWidth="1.6" />
    <circle cx="64" cy="50" r="4" fill="#FFF9F2" />
    <circle cx="34" cy="30" r="3" fill="#FFF9F2" />
    <circle cx="96" cy="30" r="3" fill="#FFF9F2" />
    <circle cx="52" cy="18" r="2.6" fill="#FFF9F2" />
    <circle cx="78" cy="18" r="2.6" fill="#FFF9F2" />
  </svg>
);

/** 最终星空彩蛋：代表陆诗晴的日系水彩软萌白色小兔子背影（坐在弯月上陪伴小鸭子嘎嘎看星空） */
export const WhiteBunnyBackSvg: React.FC<{ className?: string; width?: number }> = ({
  className,
  width = 58,
}) => (
  <svg width={width} height={width * 1.28} viewBox="0 0 84 108" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 36C24 22 21 8 28 6C35 4 40 18 39 34"
      fill="#FFF9F2"
      stroke="#6B5C54"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M30 24C28 17 28 12 30 11" stroke="#FFB8C6" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
    <path
      d="M52 36C60 22 65 10 58 7C51 4 46 18 45 34"
      fill="#FFF9F2"
      stroke="#6B5C54"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M54 24C56 17 56 12 54 11" stroke="#FFB8C6" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
    <path
      d="M18 76C18 58 26 50 42 50C58 50 66 58 66 76C66 90 57 96 42 96C27 96 18 90 18 76Z"
      fill="#FFF9F2"
      stroke="#6B5C54"
      strokeWidth="2.1"
    />
    <path d="M35 61L42 64L35 67V61Z" fill="#FFB8C6" stroke="#6B5C54" strokeWidth="1.2" />
    <path d="M49 61L42 64L49 67V61Z" fill="#FFB8C6" stroke="#6B5C54" strokeWidth="1.2" />
    <circle cx="42" cy="64" r="2.2" fill="#E88399" />
    <ellipse cx="42" cy="44" rx="19" ry="16" fill="#FFF9F2" stroke="#6B5C54" strokeWidth="2.1" />
    <circle cx="42" cy="87" r="7.5" fill="#FFFFFF" stroke="#6B5C54" strokeWidth="1.8" />
  </svg>
);

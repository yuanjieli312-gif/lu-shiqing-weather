import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CouponItem, LOVE_CONFIG } from '../config/loveConfig';
import { CouponIconSvg } from './StorybookProps';
import { HandDrawnHeartIcon } from './HandDrawnIcons';
import { renderCouponToDataUrl } from '../utils/couponExporter';
import { soundEngine } from '../utils/soundEngine';

interface ActFiveCouponsProps {
  claimedCoupons: string[];
  onClaimCoupon: (couponId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

interface ConfettiSpark {
  id: number;
  dx: number;
  dy: number;
  color: string;
  rot: number;
}

const CONFETTI_COLORS = ['#FFB8C6', '#FFE49B', '#B8DFFF', '#D8CCFF', '#E88399'];

export const ActFiveCoupons: React.FC<ActFiveCouponsProps> = ({
  claimedCoupons,
  onClaimCoupon,
  onBack,
  onNext,
}) => {
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [burstCouponId, setBurstCouponId] = useState<string | null>(null);
  const [burstSparks, setBurstSparks] = useState<ConfettiSpark[]>([]);
  const [previewExport, setPreviewExport] = useState<{ title: string; url: string } | null>(null);

  const toggleFlip = (id: string) => {
    soundEngine.playSoftClick();
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleClaim = (coupon: CouponItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playStamp();
    onClaimCoupon(coupon.id);

    // 触发彩纸爱心爆裂动效
    const sparks: ConfettiSpark[] = Array.from({ length: 14 }, (_, i) => ({
      id: Date.now() + i,
      dx: (Math.random() - 0.5) * 180,
      dy: -30 - Math.random() * 90,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: (Math.random() - 0.5) * 320,
    }));
    setBurstCouponId(coupon.id);
    setBurstSparks(sparks);
    window.setTimeout(() => setBurstCouponId(null), 900);
  };

  const handleSaveImage = (coupon: CouponItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playSoftClick();
    const isClaimed = claimedCoupons.includes(coupon.id);
    const dataUrl = renderCouponToDataUrl(coupon, isClaimed);
    if (!dataUrl) return;

    // 触发文件下载，并同时弹出可长按存图的高清预览（完美适配微信内置浏览器）
    try {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `陆诗晴专属-${coupon.title}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // 微信环境内可直接通过下方弹窗长按保存
    }
    setPreviewExport({ title: coupon.title, url: dataUrl });
  };

  return (
    <main className="act-shell act5-theme">
      <div className="act-inner-scroll">
        <header className="act-topbar">
          <button type="button" className="act-back-pill" onClick={onBack}>
            ← 回到信纸
          </button>
          <span className="act-chapter-tag">第五幕 · 陆诗晴专属特权卡</span>
          <span className="act-topbar-spacer" />
        </header>

        {/* 小猪推着装满礼物的小推车入场 */}
        <motion.section
          className="cart-entrance-banner"
          initial={{ opacity: 0, x: -48 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 150, damping: 18 }}
        >
          <div className="pig-cart-diorama" aria-hidden="true">
            <img src="./assets/images/pig-side.png" alt="推着礼物小推车的粉色小猪哼哼" className="cart-pig-img" />
            <svg className="gift-cart-svg" viewBox="0 0 116 84" fill="none">
              {/* 满车手绘礼物盒与小花 */}
              <rect x="26" y="12" width="32" height="28" rx="5" fill="#FFB8C6" stroke="#59473F" strokeWidth="2" />
              <path d="M42 12V40M26 26H58" stroke="#FFF9F2" strokeWidth="3" />
              <rect x="54" y="18" width="28" height="24" rx="5" fill="#FFE49B" stroke="#59473F" strokeWidth="2" />
              <path d="M68 18V42M54 30H82" stroke="#E88399" strokeWidth="2.5" />
              <circle cx="88" cy="24" r="10" fill="#D8CCFF" stroke="#59473F" strokeWidth="1.8" />
              {/* 复古奶油推车车筐 */}
              <path d="M10 30H22L30 62H92L100 36H24" fill="#FFF9F2" stroke="#59473F" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" />
              {/* 车轮 */}
              <circle cx="38" cy="70" r="8" fill="#FFE49B" stroke="#59473F" strokeWidth="2.2" />
              <circle cx="84" cy="70" r="8" fill="#FFE49B" stroke="#59473F" strokeWidth="2.2" />
            </svg>
          </div>

          <h1 className="act-hand-title is-coupon-title">{LOVE_CONFIG.act5.title}</h1>
          <p className="coupon-sub">{LOVE_CONFIG.act5.subtitle}</p>
          <div className="coupon-progress-pill">
            <HandDrawnHeartIcon size={13} />
            <span>
              已收下 {claimedCoupons.length} / {LOVE_CONFIG.coupons.length} 份永久权益（轻点卡片可翻转）
            </span>
          </div>
        </motion.section>

        {/* 8 张独立设计、可翻转、可盖章领取、可导出图片的精美手工票券 */}
        <section className="coupons-stack" aria-label="陆诗晴永久特别权益兑换券列表">
          {LOVE_CONFIG.coupons.map((coupon, index) => {
            const isClaimed = claimedCoupons.includes(coupon.id);
            const isFlipped = !!flippedMap[coupon.id];

            return (
              <motion.div
                key={coupon.id}
                className={`coupon-card-shell ${coupon.isSSR ? 'is-ssr' : ''} ${isClaimed ? 'is-claimed' : ''}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.35) }}
                onClick={() => toggleFlip(coupon.id)}
              >
                {/* 领取时的彩纸爆裂 */}
                <AnimatePresence>
                  {burstCouponId === coupon.id && (
                    <div className="coupon-confetti-origin" aria-hidden="true">
                      {burstSparks.map((sp) => (
                        <motion.span
                          key={sp.id}
                          className="confetti-bit"
                          style={{ backgroundColor: sp.color }}
                          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                          animate={{ x: sp.dx, y: sp.dy, opacity: 0, scale: 0.6, rotate: sp.rot }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>

                <motion.div
                  className="coupon-flip-inner"
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                >
                  {/* 正面票券 */}
                  <div className="coupon-face coupon-front" style={{ '--coupon-accent': coupon.accent } as React.CSSProperties}>
                    <div className="coupon-stub">
                      <span className="coupon-no">{coupon.number}</span>
                      <div className="coupon-icon-badge">
                        <CouponIconSvg iconKey={coupon.iconKey} size={36} />
                      </div>
                      <span className="coupon-mini-tag">{coupon.badge}</span>
                    </div>

                    <div className="coupon-perforation" aria-hidden="true" />

                    <div className="coupon-body">
                      <div className="coupon-title-row">
                        <h3>{coupon.title}</h3>
                      </div>
                      <p className="coupon-desc">{coupon.description}</p>
                      <div className="coupon-meta-row">
                        <span className="coupon-validity">有效期：{coupon.validity}</span>
                      </div>

                      <div className="coupon-actions-row">
                        <motion.button
                          type="button"
                          className={`coupon-claim-btn ${isClaimed ? 'is-done' : ''}`}
                          whileTap={{ scale: 0.92 }}
                          onClick={(e) => handleClaim(coupon, e)}
                        >
                          {isClaimed ? '已收入囊中 ♥' : '盖章领取'}
                        </motion.button>
                        <button
                          type="button"
                          className="coupon-save-btn"
                          onClick={(e) => handleSaveImage(coupon, e)}
                        >
                          存图兑现
                        </button>
                      </div>

                      {/* 盖章特效印章 */}
                      <AnimatePresence>
                        {isClaimed && (
                          <motion.div
                            className="coupon-ink-stamp"
                            initial={{ scale: 2.2, opacity: 0, rotate: -26 }}
                            animate={{ scale: 1, opacity: 0.92, rotate: -14 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                            aria-hidden="true"
                          >
                            <span>已生效</span>
                            <small>LSQ 专享</small>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* 背面票券（点击翻转查看使用说明与快速存图） */}
                  <div className="coupon-face coupon-back" style={{ '--coupon-accent': coupon.accent } as React.CSSProperties}>
                    <div className="coupon-back-content">
                      <span className="coupon-back-no">{coupon.number} · 使用细则</span>
                      <h4>{coupon.title}</h4>
                      <p>
                        本特权由穿黄色雨衣的小猪「哼哼」亲笔签发，陆诗晴女士只需将此券截图发给男朋友，即刻无条件生效，绝不推脱、绝不反悔。
                      </p>
                      <div className="coupon-actions-row is-centered">
                        {!isClaimed && (
                          <button
                            type="button"
                            className="coupon-claim-btn"
                            onClick={(e) => handleClaim(coupon, e)}
                          >
                            立即盖章领取
                          </button>
                        )}
                        <button
                          type="button"
                          className="coupon-save-btn"
                          onClick={(e) => handleSaveImage(coupon, e)}
                        >
                          生成高清券图保存
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </section>

        <div className="act-bottom-cta">
          <motion.button
            type="button"
            className="storybook-primary-btn"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              soundEngine.playPageFlip();
              onNext();
            }}
          >
            <span className="btn-shimmer" />
            <span>去玩恋爱专属盲盒机 →</span>
          </motion.button>
        </div>
      </div>

      {/* 兑换券高清图片预览弹窗（微信里可直接长按保存图片发给男朋友！） */}
      <AnimatePresence>
        {previewExport && (
          <motion.div
            className="export-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewExport(null)}
          >
            <motion.div
              className="export-modal-card"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="export-modal-tag">兑换券高清图片已生成</span>
              <img src={previewExport.url} alt={`陆诗晴专属 ${previewExport.title}`} className="export-preview-img" />
              <p className="export-modal-tip">
                手机/微信里可以<strong>长按上方图片保存</strong>，随时发给我立刻兑现！
              </p>
              <button
                type="button"
                className="storybook-primary-btn is-compact-btn"
                onClick={() => setPreviewExport(null)}
              >
                收好啦
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

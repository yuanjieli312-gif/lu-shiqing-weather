import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CouponItem, GachaItem, LOVE_CONFIG } from '../../config/loveConfig';
import { CouponIconSvg, FlowerBouquetSvg } from '../StorybookProps';
import { HandDrawnFlowerIcon, HandDrawnHeartIcon } from '../HandDrawnIcons';
import { renderCouponToDataUrl } from '../../utils/couponExporter';
import { soundEngine } from '../../utils/soundEngine';

interface LoftTreasureModalProps {
  open: boolean;
  claimedCoupons: string[];
  gachaPullCount: number;
  unlockedGachaIds: number[];
  onClose: () => void;
  onClaimCoupon: (couponId: string) => void;
  onClaimAllCoupons: (couponIds: string[]) => void;
  onRecordPull: () => void;
  onUnlockGachaItem: (itemId: number) => void;
  onOpenStarfield: () => void;
}

type TreasureTab = 'coupons' | 'candy' | 'roof';
type CandyPhase = 'ready' | 'shaking' | 'drawn' | 'legendary';
type AlbumFilter = 'all' | 'unlocked' | 'rare';

const CAPSULE_COLORS = ['#FFB8C6', '#FFE49B', '#B8DFFF', '#D8CCFF'];

/**
 * 阁楼小宝盒弹窗：集齐 8 张专属特权兑换券 + 32 签甜蜜糖果罐 + 屋顶星空直达入口
 */
export const LoftTreasureModal: React.FC<LoftTreasureModalProps> = ({
  open,
  claimedCoupons,
  gachaPullCount,
  unlockedGachaIds,
  onClose,
  onClaimCoupon,
  onClaimAllCoupons,
  onRecordPull,
  onUnlockGachaItem,
  onOpenStarfield,
}) => {
  const [tab, setTab] = useState<TreasureTab>('coupons');
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [previewExport, setPreviewExport] = useState<{ title: string; url: string } | null>(null);
  const [ssrTilt, setSsrTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  // 糖果罐抽奖状态
  const [candyPhase, setCandyPhase] = useState<CandyPhase>('ready');
  const [currentCandy, setCurrentCandy] = useState<GachaItem | null>(null);
  const [isNewUnlock, setIsNewUnlock] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [albumFilter, setAlbumFilter] = useState<AlbumFilter>('all');
  const seenIdsRef = useRef<Set<number>>(new Set(unlockedGachaIds));

  const coupons = LOVE_CONFIG.coupons;
  const allClaimed = claimedCoupons.length >= coupons.length;

  const pool = LOVE_CONFIG.act6.gachaPool;
  const unlockedSet = useMemo(() => new Set(unlockedGachaIds), [unlockedGachaIds]);
  const guaranteeAt = LOVE_CONFIG.act6.legendaryGuaranteeAt;
  const pullsRemaining = guaranteeAt - (gachaPullCount % guaranteeAt);

  const filteredAlbum = useMemo(() => {
    if (albumFilter === 'unlocked') return pool.filter((item) => unlockedSet.has(item.id));
    if (albumFilter === 'rare') return pool.filter((item) => item.rarity === 'rare');
    return pool;
  }, [pool, albumFilter, unlockedSet]);

  const toggleFlip = (id: string) => {
    soundEngine.playSoftClick();
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveImage = (coupon: CouponItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playSoftClick();
    const dataUrl = renderCouponToDataUrl(coupon, claimedCoupons.includes(coupon.id));
    if (!dataUrl) return;
    try {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `陆诗晴专属-${coupon.title}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // ignore anchor click failure
    }
    setPreviewExport({ title: coupon.title, url: dataUrl });
  };

  const handleSsrPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setSsrTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 14,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleSsrPointerLeave = () => {
    setSsrTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const handleDrawCandy = () => {
    if (candyPhase === 'shaking') return;
    soundEngine.playGachaSpin();
    setCandyPhase('shaking');

    const nextPull = gachaPullCount + 1;
    const isLegend = nextPull % guaranteeAt === 0;

    window.setTimeout(() => {
      onRecordPull();
      if (isLegend) {
        soundEngine.playMagicChime();
        setCandyPhase('legendary');
        return;
      }

      soundEngine.playPopHeart();
      let candidates = pool.filter((item) => !unlockedSet.has(item.id));
      if (candidates.length === 0) {
        candidates = pool.filter((item) => !seenIdsRef.current.has(item.id));
        if (candidates.length === 0) {
          seenIdsRef.current.clear();
          candidates = pool;
        }
      }
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      const newlyUnlocked = !unlockedSet.has(picked.id);
      seenIdsRef.current.add(picked.id);
      setIsNewUnlock(newlyUnlocked);
      onUnlockGachaItem(picked.id);
      setCurrentCandy(picked);
      setCandyPhase('drawn');
    }, 680);
  };

  const portalRoot =
    typeof document !== 'undefined' ? document.querySelector('.storybook-frame') || document.body : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="loft-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.section
            className="loft-sheet is-treasure-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="阁楼百宝箱"
          >
            <header className="loft-sheet-header">
              <div className="loft-sheet-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'coupons'}
                  className={`loft-sheet-tab ${tab === 'coupons' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('coupons');
                  }}
                >
                  🎟️ 特权券 ({claimedCoupons.length}/{coupons.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'candy'}
                  className={`loft-sheet-tab ${tab === 'candy' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('candy');
                  }}
                >
                  🍬 糖果罐 ({unlockedSet.size}/{pool.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'roof'}
                  className={`loft-sheet-tab ${tab === 'roof' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('roof');
                  }}
                >
                  🌌 看星星
                </button>
              </div>
              <button type="button" className="loft-sheet-close" onClick={onClose} aria-label="关闭">
                ✕
              </button>
            </header>

            <div className="loft-sheet-body">
              {tab === 'coupons' && (
                <div className="loft-coupons-panel">
                  <div className="loft-coupons-top">
                    <p className="loft-coupons-lead">
                      点卡片可<strong>翻转盖章</strong>，也可以直接<strong>存成图片发我兑现</strong> ♥
                    </p>
                    {!allClaimed && (
                      <button
                        type="button"
                        className="loft-claim-all-btn"
                        onClick={() => {
                          soundEngine.playMagicChime();
                          onClaimAllCoupons(coupons.map((c) => c.id));
                        }}
                      >
                        ✦ 一键全部收下
                      </button>
                    )}
                  </div>

                  <div className="loft-coupon-list">
                    {coupons.map((coupon) => {
                      const isClaimed = claimedCoupons.includes(coupon.id);
                      const isFlipped = !!flippedMap[coupon.id];

                      return (
                        <div
                          key={coupon.id}
                          className={`loft-coupon-wrap ${coupon.isSSR ? 'is-ssr' : ''}`}
                          onPointerMove={coupon.isSSR ? handleSsrPointerMove : undefined}
                          onPointerLeave={coupon.isSSR ? handleSsrPointerLeave : undefined}
                        >
                          <motion.div
                            className={`loft-coupon-inner ${isFlipped ? 'is-flipped' : ''}`}
                            style={{ transformStyle: 'preserve-3d' }}
                            animate={{
                              rotateX: coupon.isSSR ? ssrTilt.rx : 0,
                              rotateY: (isFlipped ? 180 : 0) + (coupon.isSSR ? ssrTilt.ry : 0),
                            }}
                            transition={{ type: 'spring', stiffness: 210, damping: 20 }}
                            onClick={() => toggleFlip(coupon.id)}
                          >
                            {/* 正面 */}
                            <div
                              className={`loft-coupon-face is-front ${
                                coupon.isSSR ? 'is-ssr-face' : ''
                              }`}
                              aria-hidden={isFlipped}
                            >
                              {coupon.isSSR && (
                                <span
                                  className={`loft-ssr-holo ${ssrTilt.active ? 'is-active' : ''}`}
                                  style={
                                    {
                                      '--holo-x': `${ssrTilt.gx}%`,
                                      '--holo-y': `${ssrTilt.gy}%`,
                                    } as React.CSSProperties
                                  }
                                  aria-hidden="true"
                                />
                              )}
                              <div className="loft-coupon-stub" style={{ backgroundColor: `${coupon.accent}4d` }}>
                                <span className="loft-coupon-no">{coupon.number}</span>
                                <CouponIconSvg iconKey={coupon.iconKey} size={32} />
                                <span className="loft-coupon-badge">
                                  {coupon.isSSR ? 'SSR ✦' : coupon.badge}
                                </span>
                              </div>
                              <div className="loft-coupon-main">
                                <h4>{coupon.title}</h4>
                                <p>{coupon.description}</p>
                                <span className="loft-coupon-valid">有效期：{coupon.validity}</span>
                                <div className="loft-coupon-actions">
                                  <button
                                    type="button"
                                    className="loft-coupon-btn is-save"
                                    onClick={(e) => handleSaveImage(coupon, e)}
                                  >
                                    存图
                                  </button>
                                  <button
                                    type="button"
                                    className={`loft-coupon-btn ${
                                      isClaimed ? 'is-claimed' : 'is-claim'
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      soundEngine.playStamp();
                                      onClaimCoupon(coupon.id);
                                    }}
                                  >
                                    {isClaimed ? '已盖章 ♥' : '盖章收下'}
                                  </button>
                                </div>
                              </div>
                              {isClaimed && (
                                <div className="loft-coupon-stamp" aria-hidden="true">
                                  <span>已生效</span>
                                  <small>LSQ 专享</small>
                                </div>
                              )}
                            </div>

                            {/* 背面 */}
                            <div className="loft-coupon-face is-back" aria-hidden={!isFlipped}>
                              <span className="loft-back-tag">{coupon.number} · 背面凭证</span>
                              <p className="loft-back-quote">
                                本特权由小鸭子「嘎嘎」亲笔签发，仅限 <strong>陆诗晴</strong> 使用，永久有效。
                              </p>
                              <div className="loft-coupon-actions">
                                <button
                                  type="button"
                                  className="loft-coupon-btn is-save"
                                  onClick={(e) => handleSaveImage(coupon, e)}
                                >
                                  导出图片
                                </button>
                                <button
                                  type="button"
                                  className={`loft-coupon-btn ${
                                    isClaimed ? 'is-claimed' : 'is-claim'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    soundEngine.playStamp();
                                    onClaimCoupon(coupon.id);
                                  }}
                                >
                                  {isClaimed ? '已盖章 ♥' : '立即盖章领取'}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {tab === 'candy' && (
                <div className="loft-candy-panel">
                  <div className="loft-candy-hero">
                    <motion.div
                      className="loft-candy-jar"
                      animate={
                        candyPhase === 'shaking'
                          ? { rotate: [-6, 6, -5, 5, 0], scale: [1, 1.04, 1] }
                          : { y: [0, -3, 0] }
                      }
                      transition={
                        candyPhase === 'shaking'
                          ? { duration: 0.55 }
                          : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                      }
                    >
                      <span className="loft-jar-lid" aria-hidden="true" />
                      <div className="loft-jar-glass">
                        {CAPSULE_COLORS.map((c, idx) => (
                          <span
                            key={idx}
                            className="loft-jar-candy"
                            style={{ backgroundColor: c }}
                            aria-hidden="true"
                          />
                        ))}
                        {CAPSULE_COLORS.map((c, idx) => (
                          <span
                            key={`b-${idx}`}
                            className="loft-jar-candy"
                            style={{ backgroundColor: c }}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </motion.div>

                    <div className="loft-candy-status">
                      <h3>小鸭的甜蜜糖果罐</h3>
                      <p>
                        已抽 <strong>{gachaPullCount}</strong> 颗 · 再抽{' '}
                        <strong>{pullsRemaining}</strong> 次必出隐藏鲜花大惊喜 ✨
                      </p>
                      <div className="loft-candy-btn-row">
                        <motion.button
                          type="button"
                          className="loft-candy-draw-btn"
                          whileTap={{ scale: 0.95 }}
                          onClick={handleDrawCandy}
                          disabled={candyPhase === 'shaking'}
                        >
                          {candyPhase === 'shaking' ? '摇晃糖果罐中…' : '🍬 摸一颗甜纸条'}
                        </motion.button>
                        <button
                          type="button"
                          className="loft-candy-album-btn"
                          onClick={() => {
                            soundEngine.playSoftClick();
                            setShowAlbum((s) => !s);
                          }}
                        >
                          {showAlbum ? '收起图鉴' : `图鉴 ${unlockedSet.size}/${pool.length}`}
                        </button>
                      </div>
                    </div>
                  </div>

                  {candyPhase === 'drawn' && currentCandy && (
                    <motion.div
                      className="loft-candy-result"
                      initial={{ opacity: 0, y: 12, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                    >
                      <div className="loft-candy-res-head">
                        <span>
                          {currentCandy.rarity === 'rare' ? '✦ 稀有甜蜜' : '♡ 温柔小糖'} ·{' '}
                          {currentCandy.category}
                        </span>
                        {isNewUnlock && <span className="loft-new-tag">NEW!</span>}
                      </div>
                      <p className="loft-candy-res-text">{currentCandy.text}</p>
                      <span className="loft-candy-res-id">图鉴 #{String(currentCandy.id).padStart(2, '0')}</span>
                    </motion.div>
                  )}

                  {candyPhase === 'legendary' && (
                    <motion.div
                      className="loft-candy-legend"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <div className="loft-legend-stage">
                        <img
                          src="./assets/images/duck-front.png"
                          alt="捧花的小鸭子嘎嘎"
                          className="loft-legend-duck"
                        />
                        <FlowerBouquetSvg className="loft-legend-bouquet" />
                      </div>
                      <div className="loft-legend-copy">
                        {LOVE_CONFIG.act6.legendaryLines.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="loft-legend-btn"
                        onClick={() => {
                          soundEngine.playPopHeart();
                          setCandyPhase('ready');
                        }}
                      >
                        收下这份长期偏爱 ♥
                      </button>
                    </motion.div>
                  )}

                  {showAlbum && (
                    <div className="loft-album-box">
                      <div className="loft-album-filters">
                        {[
                          { id: 'all' as const, label: `全部 (${pool.length})` },
                          { id: 'unlocked' as const, label: `已解锁 (${unlockedSet.size})` },
                          { id: 'rare' as const, label: '稀有专属' },
                        ].map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            className={`loft-album-filter ${albumFilter === f.id ? 'is-active' : ''}`}
                            onClick={() => setAlbumFilter(f.id)}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                      <div className="loft-album-grid">
                        {filteredAlbum.map((item) => {
                          const unlocked = unlockedSet.has(item.id);
                          return (
                            <div
                              key={item.id}
                              className={`loft-album-item ${unlocked ? 'is-open' : 'is-locked'}`}
                            >
                              <div className="loft-album-item-top">
                                <span>#{String(item.id).padStart(2, '0')}</span>
                                <span>{unlocked ? item.category : '未解锁'}</span>
                              </div>
                              <p>{unlocked ? item.text : '再去糖果罐摸一颗试试吧～'}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {tab === 'roof' && (
                <div className="loft-roof-panel">
                  <div className="loft-roof-preview">
                    <div className="loft-roof-stars" aria-hidden="true">
                      <HandDrawnFlowerIcon size={22} />
                      <HandDrawnHeartIcon size={20} />
                    </div>
                    <img
                      src="./assets/images/duck-back.png"
                      alt="准备爬上屋顶看星星的小鸭子背影"
                      className="loft-roof-duck"
                    />
                    <h3>阁楼天窗之上 · 专属于陆诗晴的星空</h3>
                    <p>
                      等雨停的时候，小鸭和白色小兔兔坐在弯弯的月亮上，
                      <br />
                      把漫天星星拼成「陆诗晴」，再化作一颗会跳动的大爱心。
                    </p>
                    <motion.button
                      type="button"
                      className="loft-roof-go-btn"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        soundEngine.playMagicChime();
                        onClose();
                        onOpenStarfield();
                      }}
                    >
                      ✨ 爬上阁楼屋顶看星星
                    </motion.button>
                  </div>
                </div>
              )}
            </div>
          </motion.section>

          {previewExport &&
            portalRoot &&
            createPortal(
              <motion.div
                className="loft-export-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewExport(null)}
              >
                <motion.div
                  className="loft-export-card"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3>{previewExport.title} · 高清凭证</h3>
                  <img src={previewExport.url} alt={`${previewExport.title}兑换券图片`} />
                  <p>手机微信内可长按上方兑换券保存到相册，直接发给小鸭嘎嘎兑现 ♥</p>
                  <button
                    type="button"
                    className="loft-export-close"
                    onClick={() => setPreviewExport(null)}
                  >
                    收好啦
                  </button>
                </motion.div>
              </motion.div>,
              portalRoot
            )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

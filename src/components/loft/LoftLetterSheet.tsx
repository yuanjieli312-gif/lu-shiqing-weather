import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LOVE_CONFIG } from '../../config/loveConfig';
import { soundEngine } from '../../utils/soundEngine';
import { HandDrawnHeartIcon } from '../HandDrawnIcons';

interface LoftLetterSheetProps {
  open: boolean;
  initialTab?: 'letter' | 'calendar';
  tornCalendarCount: number;
  onClose: () => void;
  onTearCalendar: (nextCount: number) => void;
  onSendInlineReply: (text: string) => Promise<void>;
  onOpenCorkboard: () => void;
}

const LETTER_QUICK_CHIPS = [
  '我有认真看这封信哦 💗',
  '其实一点点消气啦 🌤️',
  '快端奶茶来见我 🧋',
  '以后不许再那么笨了哼',
];

/**
 * 书桌信封与手撕认错日历弹窗
 */
export const LoftLetterSheet: React.FC<LoftLetterSheetProps> = ({
  open,
  initialTab = 'letter',
  tornCalendarCount,
  onClose,
  onTearCalendar,
  onSendInlineReply,
  onOpenCorkboard,
}) => {
  const [tab, setTab] = useState<'letter' | 'calendar'>(initialTab);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [heartHugged, setHeartHugged] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  const pages = LOVE_CONFIG.loft.calendarPages;
  const currentPageIdx = tornCalendarCount % pages.length;
  const currentPage = pages[currentPageIdx];

  const letterLines: string[] = [
    LOVE_CONFIG.letter.salutation,
    ...(LOVE_CONFIG.letter.specificApologyReason ? [LOVE_CONFIG.letter.specificApologyReason] : []),
    ...LOVE_CONFIG.letter.paragraphs,
    ...(LOVE_CONFIG.letter.concreteImprovementPlan
      ? [LOVE_CONFIG.letter.concreteImprovementPlan]
      : []),
    LOVE_CONFIG.letter.signOff,
  ];

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || !envelopeOpen) return;
    if (visibleLines >= letterLines.length) return;
    const timer = window.setTimeout(() => {
      setVisibleLines((n) => Math.min(letterLines.length, n + 1));
    }, 340);
    return () => window.clearTimeout(timer);
  }, [open, envelopeOpen, visibleLines, letterLines.length]);

  const handleOpenEnvelope = () => {
    soundEngine.playPageFlip();
    setEnvelopeOpen(true);
    if (visibleLines === 0) setVisibleLines(1);
  };

  const handleRevealAll = () => {
    soundEngine.playSoftClick();
    setVisibleLines(letterLines.length);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = replyDraft.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await onSendInlineReply(text);
      soundEngine.playPopHeart();
      setReplyDraft('');
      setSentNotice(true);
      window.setTimeout(() => setSentNotice(false), 2600);
    } finally {
      setSending(false);
    }
  };

  const handleTearPage = () => {
    soundEngine.playPageFlip();
    onTearCalendar(tornCalendarCount + 1);
  };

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
            className="loft-sheet is-letter-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="书桌上的手写信与认错日历"
          >
            <header className="loft-sheet-header">
              <div className="loft-sheet-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'letter'}
                  className={`loft-sheet-tab ${tab === 'letter' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('letter');
                  }}
                >
                  💌 桌上的信
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'calendar'}
                  className={`loft-sheet-tab ${tab === 'calendar' ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setTab('calendar');
                  }}
                >
                  🗓️ 认错日历
                </button>
              </div>
              <button type="button" className="loft-sheet-close" onClick={onClose} aria-label="关闭">
                ✕
              </button>
            </header>

            <div className="loft-sheet-body">
              {tab === 'letter' ? (
                !envelopeOpen ? (
                  <div className="loft-envelope-stage">
                    <p className="loft-envelope-lead">
                      阁楼书桌上放着一封带着红心火漆印的信，
                      <br />
                      点开它，听小鸭子认真跟你说几句心里话。
                    </p>
                    <motion.button
                      type="button"
                      className="loft-wax-envelope"
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleOpenEnvelope}
                    >
                      <span className="loft-env-flap" aria-hidden="true" />
                      <span className="loft-env-seal" aria-hidden="true">
                        ♥
                      </span>
                      <span className="loft-env-to">致：陆诗晴小朋友</span>
                      <span className="loft-env-cta">轻触红心火漆 · 拆开信封</span>
                    </motion.button>
                  </div>
                ) : (
                  <div className="loft-letter-scroll-wrap">
                    <div className="loft-letter-paper" onClick={handleRevealAll}>
                      {visibleLines < letterLines.length && (
                        <span className="loft-letter-skip">点击信纸立刻展开全文 ▾</span>
                      )}

                      <div className="loft-letter-lines">
                        {letterLines.slice(0, visibleLines).map((line, idx) => (
                          <motion.p
                            key={idx}
                            className={`loft-letter-p ${idx === 0 ? 'is-salutation' : ''} ${
                              line.trim() === '对不起。' ? 'is-apology-key' : ''
                            } ${idx === letterLines.length - 1 ? 'is-signoff' : ''}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.32 }}
                          >
                            {line}
                          </motion.p>
                        ))}
                      </div>

                      {visibleLines >= letterLines.length && (
                        <div className="loft-letter-heart-box" onClick={(e) => e.stopPropagation()}>
                          {heartHugged ? (
                            <motion.div
                              className="loft-letter-hug-reveal"
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                            >
                              <img
                                src="./assets/images/duck-hug-want.png"
                                alt="抱住爱心的小鸭子嘎嘎"
                                className="loft-letter-hug-duck"
                              />
                              <span>“不管今天几度，小鸭都这样一直抱着你的小心心！”</span>
                            </motion.div>
                          ) : (
                            <motion.button
                              type="button"
                              className="loft-letter-beat-btn"
                              animate={{ scale: [1, 1.12, 1] }}
                              transition={{ duration: 1.4, repeat: Infinity }}
                              onClick={() => {
                                soundEngine.playPopHeart();
                                setHeartHugged(true);
                              }}
                              aria-label="点一点跳动的小爱心"
                            >
                              <HandDrawnHeartIcon size={26} />
                            </motion.button>
                          )}
                          <span className="loft-letter-heart-hint">
                            {heartHugged ? '已抱紧这颗属于陆诗晴的爱心 ♥' : '点一下这颗跳动的小爱心'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* 信尾内联快捷回复：直接同步到双方软木板 */}
                    <div className="loft-letter-reply-box">
                      <div className="loft-letter-reply-head">
                        <img src="./assets/images/duck-avatar.png" alt="小鸭嘎嘎头像" />
                        <div>
                          <strong>给小鸭子留一句此刻想说的话</strong>
                          <span>发送后会直接贴到你们双方的软木板上</span>
                        </div>
                      </div>

                      <div className="loft-letter-reply-chips">
                        {LETTER_QUICK_CHIPS.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className="loft-reply-chip"
                            onClick={async () => {
                              if (sending) return;
                              setSending(true);
                              try {
                                await onSendInlineReply(chip);
                                soundEngine.playPopHeart();
                                setSentNotice(true);
                                window.setTimeout(() => setSentNotice(false), 2600);
                              } finally {
                                setSending(false);
                              }
                            }}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>

                      <form className="loft-reply-form" onSubmit={handleSendReply}>
                        <textarea
                          rows={2}
                          className="loft-reply-input"
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="写一句悄悄话，小鸭子那边马上能看到…"
                        />
                        <div className="loft-reply-actions">
                          <button
                            type="submit"
                            className="loft-reply-send"
                            disabled={sending || !replyDraft.trim()}
                          >
                            {sending ? '发送中…' : '贴到软木板 💌'}
                          </button>
                          <button
                            type="button"
                            className="loft-reply-open-board"
                            onClick={() => {
                              onClose();
                              onOpenCorkboard();
                            }}
                          >
                            查看软木板 →
                          </button>
                        </div>
                        {sentNotice && (
                          <span className="loft-reply-sent-tip">
                            已同步贴到双方软木板啦，另一边也能看到 ♥
                          </span>
                        )}
                      </form>
                    </div>
                  </div>
                )
              ) : (
                <div className="loft-calendar-stage">
                  <p className="loft-calendar-intro">
                    书桌角放着一本手撕认错日历，每撕一页都会同步记录下来，每天都有一句哄你的小保证～
                  </p>

                  <motion.div
                    key={currentPage.day + tornCalendarCount}
                    className="loft-calendar-pad"
                    initial={{ rotateX: -24, opacity: 0.4, y: -10 }}
                    animate={{ rotateX: 0, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  >
                    <div className="loft-cal-binding" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="loft-cal-top-row">
                      <span className="loft-cal-day">{currentPage.day}</span>
                      <span className="loft-cal-tag">{currentPage.tag}</span>
                    </div>
                    <h3 className="loft-cal-title">{currentPage.title}</h3>
                    <p className="loft-cal-body">{currentPage.body}</p>
                    <div className="loft-cal-footer">
                      <img
                        src="./assets/images/duck-face-shy.png"
                        alt="乖乖听训小鸭表情"
                        className="loft-cal-duck"
                      />
                      <span>已撕 {tornCalendarCount} 页 · 全部诚意均长期有效</span>
                    </div>
                  </motion.div>

                  <motion.button
                    type="button"
                    className="loft-cal-tear-btn"
                    whileTap={{ scale: 0.95 }}
                    onClick={handleTearPage}
                  >
                    ✋ 撕下这一页 · 翻看下一条保证
                  </motion.button>
                </div>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

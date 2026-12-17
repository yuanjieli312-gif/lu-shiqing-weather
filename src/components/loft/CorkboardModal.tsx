import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LoftMood,
  LoftNoteItem,
  LoftSenderRole,
  LoftSyncStatus,
  normalizeRoomCode,
} from '../../services/loftSync';
import { soundEngine } from '../../utils/soundEngine';

interface CorkboardModalProps {
  open: boolean;
  role: LoftSenderRole;
  roomCode: string;
  notes: LoftNoteItem[];
  syncStatus: LoftSyncStatus;
  onClose: () => void;
  onChangeRole: (role: LoftSenderRole) => void;
  onChangeRoomCode: (code: string) => void;
  onRefreshSync: () => Promise<void>;
  onPostNote: (text: string, mood: LoftMood, sticker?: string) => Promise<void>;
}

const MOOD_OPTIONS: Array<{ id: LoftMood; icon: string; label: string }> = [
  { id: 'sunny', icon: '☀️', label: '放晴啦' },
  { id: 'partly', icon: '🌤️', label: '消气中' },
  { id: 'rainy', icon: '🌧️', label: '下小雨' },
  { id: 'storm', icon: '⛈️', label: '气鼓鼓' },
  { id: 'hug', icon: '🫂', label: '求抱抱' },
];

const QUICK_CHIPS: Array<{ label: string; mood: LoftMood; sticker: string }> = [
  { label: '想你啦 💗', mood: 'hug', sticker: '💗' },
  { label: '喝奶茶去 🧋', mood: 'sunny', sticker: '🧋' },
  { label: '抱抱鸭鸭 🫂', mood: 'hug', sticker: '🫂' },
  { label: '消气一点点啦 🌤️', mood: 'partly', sticker: '🌤️' },
  { label: '快给我道歉 😤', mood: 'storm', sticker: '😤' },
  { label: '晚安好梦 🌙', mood: 'sunny', sticker: '🌙' },
];

const NOTE_PALETTES = ['is-butter', 'is-sakura', 'is-sky', 'is-cream'] as const;

function formatNoteTime(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  if (isToday) return `今天 ${hh}:${mm}`;
  return `${date.getMonth() + 1}/${date.getDate()} ${hh}:${mm}`;
}

/**
 * 阁楼墙壁软木板 · 双人实时便签墙
 */
export const CorkboardModal: React.FC<CorkboardModalProps> = ({
  open,
  role,
  roomCode,
  notes,
  syncStatus,
  onClose,
  onChangeRole,
  onChangeRoomCode,
  onRefreshSync,
  onPostNote,
}) => {
  const [draft, setDraft] = useState('');
  const [mood, setMood] = useState<LoftMood>('partly');
  const [sending, setSending] = useState(false);
  const [showRoomConfig, setShowRoomConfig] = useState(false);
  const [roomInput, setRoomInput] = useState(roomCode);
  const [copiedRoom, setCopiedRoom] = useState(false);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRoomInput(roomCode);
  }, [roomCode]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [open, notes.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await onPostNote(text, mood);
      soundEngine.playPopHeart();
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  const handleQuickChip = async (chip: (typeof QUICK_CHIPS)[number]) => {
    if (sending) return;
    setSending(true);
    try {
      await onPostNote(chip.label, chip.mood, chip.sticker);
      soundEngine.playPopHeart();
    } finally {
      setSending(false);
    }
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const next = normalizeRoomCode(roomInput);
    setRoomInput(next);
    onChangeRoomCode(next);
    setShowRoomConfig(false);
    soundEngine.playSoftClick();
  };

  const handleCopyRoom = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopiedRoom(true);
      window.setTimeout(() => setCopiedRoom(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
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
            className="cork-sheet"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 270, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="软木板双人实时便签墙"
          >
            <header className="cork-header">
              <div>
                <h2 className="cork-title">📌 阁楼软木板 · 双人小纸条</h2>
                <div className="cork-sync-row">
                  <span
                    className={`loft-sync-dot ${syncStatus.connected ? 'is-online' : 'is-offline'}`}
                    aria-hidden="true"
                  />
                  <span>{syncStatus.providerName}</span>
                </div>
              </div>

              <div className="cork-header-actions">
                <button
                  type="button"
                  className={`cork-tool-btn ${showRoomConfig ? 'is-active' : ''}`}
                  onClick={() => {
                    soundEngine.playSoftClick();
                    setShowRoomConfig((v) => !v);
                  }}
                >
                  🔑 暗号
                </button>
                <button
                  type="button"
                  className="cork-tool-btn"
                  onClick={() => {
                    soundEngine.playSoftClick();
                    void onRefreshSync();
                  }}
                  aria-label="立即刷新云端便签"
                >
                  ↻
                </button>
                <button type="button" className="cork-close-btn" onClick={onClose} aria-label="关闭软木板">
                  ✕
                </button>
              </div>
            </header>

            <AnimatePresence>
              {showRoomConfig && (
                <motion.form
                  className="cork-room-drawer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleSaveRoom}
                >
                  <p className="cork-room-hint">
                    两个人的手机输入同一个秘密暗号，就能实时看见彼此贴的纸条、投喂和装扮：
                  </p>
                  <div className="cork-room-row">
                    <input
                      type="text"
                      className="cork-room-input"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value)}
                      maxLength={48}
                      placeholder="输入专属暗号..."
                    />
                    <button type="button" className="cork-room-copy" onClick={handleCopyRoom}>
                      {copiedRoom ? '已复制 ✓' : '复制'}
                    </button>
                    <button type="submit" className="cork-room-apply">
                      连接
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="cork-role-tabs" role="tablist" aria-label="选择留言身份">
              <button
                type="button"
                role="tab"
                aria-selected={role === 'lsq'}
                className={`cork-role-btn ${role === 'lsq' ? 'is-active' : ''}`}
                onClick={() => {
                  soundEngine.playSoftClick();
                  onChangeRole('lsq');
                }}
              >
                🐰 我是陆诗晴
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'duck'}
                className={`cork-role-btn ${role === 'duck' ? 'is-active' : ''}`}
                onClick={() => {
                  soundEngine.playSoftQuack();
                  onChangeRole('duck');
                }}
              >
                🐥 我是小鸭子
              </button>
            </div>

            <div className="cork-board-feed">
              {notes.length === 0 ? (
                <div className="cork-empty-state">
                  <img
                    src="./assets/images/duck-avatar.png"
                    alt="探头等便利贴的小鸭子"
                    className="cork-empty-duck"
                  />
                  <p>软木板上还没有纸条哦～</p>
                  <span>
                    点下方快捷贴纸或写一句悄悄话，另一只手机打开就会实时弹出来 ✨
                  </span>
                </div>
              ) : (
                notes.map((note, idx) => {
                  const moodMeta = MOOD_OPTIONS.find((m) => m.id === note.mood) ?? MOOD_OPTIONS[1];
                  const paletteClass = NOTE_PALETTES[idx % NOTE_PALETTES.length];
                  const tiltDeg = idx % 2 === 0 ? '-0.8deg' : '0.8deg';
                  return (
                    <motion.article
                      key={note.id}
                      className={`cork-sticky-note ${paletteClass} ${
                        note.sender === role ? 'is-mine' : 'is-partner'
                      }`}
                      style={{ transform: `rotate(${tiltDeg})` }}
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                    >
                      <span className="cork-pushpin" aria-hidden="true" />
                      <div className="cork-note-meta">
                        <span className="cork-note-sender">
                          {note.sender === 'lsq' ? '🐰 陆诗晴' : '🐥 小鸭嘎嘎'}
                        </span>
                        <span className="cork-note-mood">
                          {moodMeta.icon} {moodMeta.label}
                        </span>
                        <span className="cork-note-time">{formatNoteTime(note.createdAt)}</span>
                      </div>
                      <p className="cork-note-text">{note.text}</p>
                    </motion.article>
                  );
                })
              )}
              <div ref={listEndRef} />
            </div>

            <footer className="cork-composer">
              <div className="cork-mood-row" role="group" aria-label="此刻心情天气">
                {MOOD_OPTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`cork-mood-chip ${mood === item.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      soundEngine.playSoftClick();
                      setMood(item.id);
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="cork-quick-row">
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className="cork-quick-chip"
                    onClick={() => void handleQuickChip(chip)}
                    disabled={sending}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <form className="cork-input-form" onSubmit={handleSubmit}>
                <textarea
                  className="cork-textarea"
                  rows={1}
                  maxLength={320}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    role === 'lsq'
                      ? '给小鸭子贴一张小纸条，实时同步…'
                      : '给陆诗晴贴一张小纸条，实时同步…'
                  }
                />
                <button
                  type="submit"
                  className="cork-send-btn"
                  disabled={sending || !draft.trim()}
                >
                  {sending ? '贴上中' : '贴上去 📌'}
                </button>
              </form>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

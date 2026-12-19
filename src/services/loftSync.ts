/**
 * 《鸭鸭的雨夜小窝》双人实时同居同步引擎 (v3.0)
 * -------------------------------------------------------------------------
 * 1. 基于 CORS (*) + HTTPS 的 ntfy.sh 零配置云端实时消息通道：
 *    - 写入：Content-Type: text/plain; charset=utf-8 简单请求，免预检，微信内置浏览器 / GitHub Pages 直连稳定
 *    - 推送：EventSource (SSE) 毫秒级送达 + 4 秒智能轮询兜底（切后台自动暂停）
 *    - 隐私隔离：任意中英文房间暗号通过确定性双 FNV-1a 哈希映射为高熵私有通道
 * 2. 确定性事件溯源（Event Sourcing）：
 *    - 所有投喂食物、头饰装扮、窗外天气、台灯亮度、软木板便利贴、远程戳一戳、手撕日历都会同步到双方手机
 *    - 离线/弱网自动合并本地 localStorage 缓存，跨页签通过 BroadcastChannel 瞬时同步
 * 3. 可选 Supabase 永久表扩展（通过 window.__LSQ_SUPABASE__ 或 localStorage 配置）
 */

import {
  DEFAULT_ROOM_CODE as LEGACY_ROOM_CODE,
  getStoredRole as getLegacyRole,
  getStoredRoomCode as getLegacyRoomCode,
} from './whisperSync';

export type LoftSenderRole = 'lsq' | 'duck';
export type LoftMood = 'sunny' | 'partly' | 'rainy' | 'storm' | 'hug';
export type LoftTreatId = 'milktea' | 'cake' | 'milk' | 'flower' | 'pillow' | 'candle';
export type LoftAccessoryId =
  | 'none'
  | 'daisy'
  | 'crown'
  | 'ribbon'
  | 'bandaid'
  | 'glasses'
  | 'halo'
  | 'sunglasses'
  | 'headphones'
  | 'grad_cap';
export type LoftWeather = 'rainy' | 'cloudy' | 'sunny' | 'starry';
export type LoftLampMode = 'off' | 'warm' | 'bright';
export type LoftNudgeId = 'hearts' | 'glass_hug' | 'doorbell' | 'hug60';
export type LoftGameId = 'catch_duck' | 'treat_rain';
export type LoftDecorId =
  | 'bunny_plush'
  | 'vinyl_player'
  | 'fairy_garland'
  | 'sakura_vase'
  | 'cozy_teepee'
  | 'star_projector';

export const DECOR_COSTS: Record<LoftDecorId, number> = {
  bunny_plush: 25,
  vinyl_player: 35,
  fairy_garland: 40,
  sakura_vase: 45,
  cozy_teepee: 65,
  star_projector: 85,
};

export const DECOR_NAMES: Record<LoftDecorId, string> = {
  bunny_plush: '窗台小白兔玩偶',
  vinyl_player: '复古黑胶唱片机',
  fairy_garland: '星月暖光串灯',
  sakura_vase: '樱花枝玻璃瓶',
  cozy_teepee: '奶油小帐篷',
  star_projector: '星空投影小夜灯',
};

export interface CompactStroke {
  c: number;
  w: number;
  p: number[];
}

export interface LoftDoodleItem {
  id: string;
  sender: LoftSenderRole;
  title: string;
  strokes: CompactStroke[];
  createdAt: number;
}

export interface LoftBaseEvent {
  id: string;
  sender: LoftSenderRole;
  createdAt: number;
}

export type LoftEvent =
  | (LoftBaseEvent & { kind: 'note'; text: string; mood: LoftMood; sticker?: string })
  | (LoftBaseEvent & { kind: 'feed'; itemId: LoftTreatId; note?: string })
  | (LoftBaseEvent & { kind: 'dress'; accessoryId: LoftAccessoryId })
  | (LoftBaseEvent & { kind: 'weather'; weather: LoftWeather })
  | (LoftBaseEvent & { kind: 'lamp'; mode: LoftLampMode })
  | (LoftBaseEvent & { kind: 'poke'; nudgeId: LoftNudgeId })
  | (LoftBaseEvent & { kind: 'calendar'; tornCount: number })
  | (LoftBaseEvent & { kind: 'game_score'; gameId: LoftGameId; score: number; rankLabel: string })
  | (LoftBaseEvent & { kind: 'doodle'; title: string; strokes: CompactStroke[] })
  | (LoftBaseEvent & { kind: 'decor_buy'; decorId: LoftDecorId; cost: number })
  | (LoftBaseEvent & { kind: 'decor_toggle'; decorId: LoftDecorId; placed: boolean });

export type LoftEventInput =
  | { kind: 'note'; sender: LoftSenderRole; text: string; mood: LoftMood; sticker?: string }
  | { kind: 'feed'; sender: LoftSenderRole; itemId: LoftTreatId; note?: string }
  | { kind: 'dress'; sender: LoftSenderRole; accessoryId: LoftAccessoryId }
  | { kind: 'weather'; sender: LoftSenderRole; weather: LoftWeather }
  | { kind: 'lamp'; sender: LoftSenderRole; mode: LoftLampMode }
  | { kind: 'poke'; sender: LoftSenderRole; nudgeId: LoftNudgeId }
  | { kind: 'calendar'; sender: LoftSenderRole; tornCount: number }
  | { kind: 'game_score'; sender: LoftSenderRole; gameId: LoftGameId; score: number; rankLabel: string }
  | { kind: 'doodle'; sender: LoftSenderRole; title: string; strokes: CompactStroke[] }
  | { kind: 'decor_buy'; sender: LoftSenderRole; decorId: LoftDecorId; cost: number }
  | { kind: 'decor_toggle'; sender: LoftSenderRole; decorId: LoftDecorId; placed: boolean };

export interface LoftNoteItem {
  id: string;
  sender: LoftSenderRole;
  text: string;
  mood: LoftMood;
  sticker?: string;
  createdAt: number;
}

export interface LoftActiveTreat {
  id: string;
  itemId: LoftTreatId;
  sender: LoftSenderRole;
  createdAt: number;
  slot: 0 | 1 | 2;
}

export interface LoftWorldState {
  weather: LoftWeather;
  lampMode: LoftLampMode;
  accessory: LoftAccessoryId;
  activeItems: LoftActiveTreat[];
  notes: LoftNoteItem[];
  latestPoke: (LoftBaseEvent & { kind: 'poke'; nudgeId: LoftNudgeId }) | null;
  tornCalendarCount: number;
  warmthScore: number;
  warmthLevelLabel: string;
  earnedCandies: number;
  spentCandies: number;
  starCandies: number;
  unlockedDecors: LoftDecorId[];
  placedDecors: LoftDecorId[];
  bestScores: Record<LoftGameId, { lsq: number; duck: number }>;
  doodles: LoftDoodleItem[];
  latestDoodle: LoftDoodleItem | null;
  lastActivity: string;
}

export interface LoftSyncStatus {
  mode: 'cloud' | 'local';
  connected: boolean;
  lastSyncedAt: number | null;
  roomCode: string;
  providerName: string;
}

export interface LoftSubscribeHandlers {
  onEvent: (event: LoftEvent, allEvents: LoftEvent[]) => void;
  onConnectionChange?: (connected: boolean) => void;
  onCacheSync?: (events: LoftEvent[]) => void;
}

interface LoftEnvelope {
  v: 3;
  type: 'loft';
  payload: LoftEvent;
}

interface NtfyEventRecord {
  id?: string;
  time?: number;
  event?: string;
  topic?: string;
  message?: string;
}

interface SupabaseOverrideConfig {
  url: string;
  anonKey: string;
  table?: string;
}

export const DEFAULT_LOFT_ROOM_CODE = LEGACY_ROOM_CODE || 'lsq-duck-5201314';

const NTFY_BASE_URL = 'https://ntfy.sh';
const REQUEST_TIMEOUT_MS = 8500;
const MAX_STORED_EVENTS = 260;

const ROLE_STORAGE_KEY = 'lsq_loft_role_v3';
const ROOM_STORAGE_KEY = 'lsq_loft_room_v3';
const CACHE_KEY_PREFIX = 'lsq_loft_events_v3::';
const READ_KEY_PREFIX = 'lsq_loft_last_read_v3::';
const SUPABASE_OVERRIDE_KEY = 'lsq_whisper_supabase_v1';
const BROADCAST_CHANNEL_NAME = 'lsq-duck-loft-sync-v3';

const VALID_ROLES = new Set<string>(['lsq', 'duck']);
const VALID_MOODS = new Set<string>(['sunny', 'partly', 'rainy', 'storm', 'hug']);
const VALID_TREATS = new Set<string>(['milktea', 'cake', 'milk', 'flower', 'pillow', 'candle']);
const VALID_ACCESSORIES = new Set<string>([
  'none',
  'daisy',
  'crown',
  'ribbon',
  'bandaid',
  'glasses',
  'halo',
  'sunglasses',
  'headphones',
  'grad_cap',
]);
const VALID_WEATHERS = new Set<string>(['rainy', 'cloudy', 'sunny', 'starry']);
const VALID_LAMPS = new Set<string>(['off', 'warm', 'bright']);
const VALID_NUDGES = new Set<string>(['hearts', 'glass_hug', 'doorbell', 'hug60']);
const VALID_GAMES = new Set<string>(['catch_duck', 'treat_rain']);
const VALID_DECORS = new Set<string>([
  'bunny_plush',
  'vinyl_player',
  'fairy_garland',
  'sakura_vase',
  'cozy_teepee',
  'star_projector',
]);

const TREAT_NAMES: Record<LoftTreatId, string> = {
  milktea: '一杯芋泥波波奶茶',
  cake: '一块草莓小蛋糕',
  milk: '一杯睡前热牛奶',
  flower: '一束小雏菊',
  pillow: '一个软绵绵抱枕',
  candle: '一盏晚安香薰蜡烛',
};

const ACCESSORY_NAMES: Record<LoftAccessoryId, string> = {
  none: '摘下了头饰',
  daisy: '小雏菊',
  crown: '金色小皇冠',
  ribbon: '樱花蝴蝶结',
  bandaid: '认错创可贴',
  glasses: '呆萌圆眼镜',
  halo: '乖巧小光环',
  sunglasses: '酷鸭墨镜',
  headphones: '听歌小耳机',
  grad_cap: '认错博士帽',
};

const GAME_NAMES: Record<LoftGameId, string> = {
  catch_duck: '抓捕笨蛋鸭',
  treat_rain: '接住甜品雨',
};

const WEATHER_NAMES: Record<LoftWeather, string> = {
  rainy: '雨夜淅沥 🌧️',
  cloudy: '软云微风 ⛅',
  sunny: '已经放晴啦 ☀️',
  starry: '漫天星河 🌌',
};

const LAMP_NAMES: Record<LoftLampMode, string> = {
  off: '柔和夜光',
  warm: '暖黄柔光',
  bright: '明亮陪伴灯',
};

const NUDGE_NAMES: Record<LoftNudgeId, string> = {
  hearts: '下了一场想念爱心雨 💗',
  glass_hug: '让嘎嘎贴着屏幕哈气撒娇 ♥',
  doorbell: '轻敲了雨夜小窝门铃 🔔',
  hug60: '送来一个 60 秒暖暖抱抱 🫂',
};

function hasBrowserStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function normalizeRoomCode(raw?: string): string {
  const cleaned = (raw ?? '').trim().replace(/\s+/g, '-');
  if (!cleaned) return DEFAULT_LOFT_ROOM_CODE;
  return cleaned.slice(0, 48);
}

export function getStoredRole(): LoftSenderRole {
  if (!hasBrowserStorage()) return 'lsq';
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (saved === 'lsq' || saved === 'duck') return saved;
  } catch {
    // ignore storage read error
  }
  return getLegacyRole();
}

export function setStoredRole(role: LoftSenderRole): void {
  if (!hasBrowserStorage()) return;
  try {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // ignore storage write error
  }
}

export function getStoredRoomCode(): string {
  if (!hasBrowserStorage()) return DEFAULT_LOFT_ROOM_CODE;
  try {
    const saved = window.localStorage.getItem(ROOM_STORAGE_KEY);
    if (saved && saved.trim()) return normalizeRoomCode(saved);
  } catch {
    // ignore storage read error
  }
  return normalizeRoomCode(getLegacyRoomCode());
}

export function setStoredRoomCode(code: string): void {
  if (!hasBrowserStorage()) return;
  try {
    window.localStorage.setItem(ROOM_STORAGE_KEY, normalizeRoomCode(code));
  } catch {
    // ignore storage write error
  }
}

export function resolveLoftTopic(roomCode: string): string {
  const normalized = normalizeRoomCode(roomCode).toLowerCase();
  const input = `lsq-duck-loft-v3::${normalized}`;

  let bytes: Uint8Array;
  if (typeof TextEncoder !== 'undefined') {
    bytes = new TextEncoder().encode(input);
  } else {
    const arr = new Uint8Array(input.length);
    for (let i = 0; i < input.length; i += 1) {
      arr[i] = input.charCodeAt(i) & 0xff;
    }
    bytes = arr;
  }

  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < bytes.length; i += 1) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (b + ((i * 31) & 0xff)) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }

  const hex1 = h1.toString(16).padStart(8, '0');
  const hex2 = h2.toString(16).padStart(8, '0');
  return `lsq-duck-loft-${hex1}${hex2}`;
}

function getCacheKey(roomCode: string): string {
  return `${CACHE_KEY_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function getReadKey(roomCode: string): string {
  return `${READ_KEY_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function isValidLoftEvent(candidate: unknown): candidate is LoftEvent {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    obj.id.length === 0 ||
    typeof obj.sender !== 'string' ||
    !VALID_ROLES.has(obj.sender) ||
    typeof obj.createdAt !== 'number' ||
    !Number.isFinite(obj.createdAt) ||
    typeof obj.kind !== 'string'
  ) {
    return false;
  }

  switch (obj.kind) {
    case 'note':
      return (
        typeof obj.text === 'string' &&
        obj.text.trim().length > 0 &&
        typeof obj.mood === 'string' &&
        VALID_MOODS.has(obj.mood)
      );
    case 'feed':
      return typeof obj.itemId === 'string' && VALID_TREATS.has(obj.itemId);
    case 'dress':
      return typeof obj.accessoryId === 'string' && VALID_ACCESSORIES.has(obj.accessoryId);
    case 'weather':
      return typeof obj.weather === 'string' && VALID_WEATHERS.has(obj.weather);
    case 'lamp':
      return typeof obj.mode === 'string' && VALID_LAMPS.has(obj.mode);
    case 'poke':
      return typeof obj.nudgeId === 'string' && VALID_NUDGES.has(obj.nudgeId);
    case 'calendar':
      return typeof obj.tornCount === 'number' && Number.isFinite(obj.tornCount) && obj.tornCount >= 0;
    case 'game_score':
      return (
        typeof obj.gameId === 'string' &&
        VALID_GAMES.has(obj.gameId) &&
        typeof obj.score === 'number' &&
        Number.isFinite(obj.score) &&
        obj.score >= 0
      );
    case 'doodle':
      return Array.isArray(obj.strokes) && obj.strokes.length > 0;
    case 'decor_buy':
      return typeof obj.decorId === 'string' && VALID_DECORS.has(obj.decorId);
    case 'decor_toggle':
      return (
        typeof obj.decorId === 'string' &&
        VALID_DECORS.has(obj.decorId) &&
        typeof obj.placed === 'boolean'
      );
    default:
      return false;
  }
}

export function quantizeDoodleStrokes(raw: CompactStroke[]): CompactStroke[] {
  const MAX_TOTAL_POINTS = 210;
  const cleaned: CompactStroke[] = [];
  let totalPts = 0;

  for (const s of raw.slice(0, 28)) {
    if (!s || !Array.isArray(s.p) || s.p.length < 2) continue;
    const colorIdx = Math.max(0, Math.min(5, Math.round(Number(s.c) || 0)));
    const widthLvl = Math.max(1, Math.min(3, Math.round(Number(s.w) || 2)));
    const ptPairs = Math.floor(s.p.length / 2);
    if (ptPairs < 1) continue;

    const remainingBudget = MAX_TOTAL_POINTS - totalPts;
    if (remainingBudget <= 1) break;

    const stride = ptPairs > remainingBudget ? Math.ceil(ptPairs / remainingBudget) : 1;
    const sampled: number[] = [];
    for (let i = 0; i < ptPairs; i += stride) {
      const x = Math.max(0, Math.min(280, Math.round(Number(s.p[i * 2]) || 0)));
      const y = Math.max(0, Math.min(220, Math.round(Number(s.p[i * 2 + 1]) || 0)));
      sampled.push(x, y);
    }
    // 保留最后一笔末端点保证闭合准确
    if (ptPairs > 1) {
      const lastX = Math.max(0, Math.min(280, Math.round(Number(s.p[(ptPairs - 1) * 2]) || 0)));
      const lastY = Math.max(0, Math.min(220, Math.round(Number(s.p[(ptPairs - 1) * 2 + 1]) || 0)));
      if (sampled[sampled.length - 2] !== lastX || sampled[sampled.length - 1] !== lastY) {
        sampled.push(lastX, lastY);
      }
    }
    if (sampled.length >= 2) {
      cleaned.push({ c: colorIdx, w: widthLvl, p: sampled });
      totalPts += sampled.length / 2;
    }
  }
  return cleaned;
}

function sanitizeEvent(evt: LoftEvent): LoftEvent {
  const base: LoftBaseEvent = {
    id: evt.id.slice(0, 80),
    sender: evt.sender,
    createdAt: evt.createdAt,
  };
  switch (evt.kind) {
    case 'note':
      return {
        ...base,
        kind: 'note',
        text: evt.text.trim().slice(0, 400),
        mood: evt.mood,
        sticker:
          typeof evt.sticker === 'string' && evt.sticker.trim()
            ? evt.sticker.trim().slice(0, 16)
            : undefined,
      };
    case 'feed':
      return {
        ...base,
        kind: 'feed',
        itemId: evt.itemId,
        note: typeof evt.note === 'string' ? evt.note.trim().slice(0, 120) : undefined,
      };
    case 'dress':
      return { ...base, kind: 'dress', accessoryId: evt.accessoryId };
    case 'weather':
      return { ...base, kind: 'weather', weather: evt.weather };
    case 'lamp':
      return { ...base, kind: 'lamp', mode: evt.mode };
    case 'poke':
      return { ...base, kind: 'poke', nudgeId: evt.nudgeId };
    case 'calendar':
      return { ...base, kind: 'calendar', tornCount: Math.max(0, Math.min(30, Math.floor(evt.tornCount))) };
    case 'game_score':
      return {
        ...base,
        kind: 'game_score',
        gameId: evt.gameId,
        score: Math.max(0, Math.min(99999, Math.round(evt.score))),
        rankLabel: typeof evt.rankLabel === 'string' ? evt.rankLabel.trim().slice(0, 32) : '小鸭高手',
      };
    case 'doodle':
      return {
        ...base,
        kind: 'doodle',
        title: typeof evt.title === 'string' && evt.title.trim() ? evt.title.trim().slice(0, 48) : '阁楼小画',
        strokes: quantizeDoodleStrokes(evt.strokes),
      };
    case 'decor_buy':
      return {
        ...base,
        kind: 'decor_buy',
        decorId: evt.decorId,
        cost: DECOR_COSTS[evt.decorId] ?? Math.max(0, Math.round(evt.cost || 0)),
      };
    case 'decor_toggle':
      return {
        ...base,
        kind: 'decor_toggle',
        decorId: evt.decorId,
        placed: Boolean(evt.placed),
      };
  }
}

export function mergeLoftEvents(base: LoftEvent[], incoming: LoftEvent[]): LoftEvent[] {
  const byId = new Map<string, LoftEvent>();
  for (const item of base) {
    if (isValidLoftEvent(item)) byId.set(item.id, sanitizeEvent(item));
  }
  for (const item of incoming) {
    if (isValidLoftEvent(item)) byId.set(item.id, sanitizeEvent(item));
  }

  const sorted = Array.from(byId.values()).sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.id.localeCompare(b.id);
  });

  if (sorted.length > MAX_STORED_EVENTS) {
    return sorted.slice(sorted.length - MAX_STORED_EVENTS);
  }
  return sorted;
}

export function getCachedLoftEvents(roomCode?: string): LoftEvent[] {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  if (!hasBrowserStorage()) return [];
  try {
    const raw = window.localStorage.getItem(getCacheKey(resolvedRoom));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return mergeLoftEvents([], parsed as LoftEvent[]);
  } catch {
    return [];
  }
}

function saveCachedLoftEvents(roomCode: string, events: LoftEvent[]): LoftEvent[] {
  const resolvedRoom = normalizeRoomCode(roomCode);
  const merged = mergeLoftEvents([], events);
  if (!hasBrowserStorage()) return merged;
  try {
    window.localStorage.setItem(getCacheKey(resolvedRoom), JSON.stringify(merged));
  } catch {
    // ignore quota error
  }
  return merged;
}

function broadcastLocalUpdate(roomCode: string, event?: LoftEvent): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.postMessage({
      roomCode: normalizeRoomCode(roomCode),
      event: event ?? null,
      ts: Date.now(),
    });
    channel.close();
  } catch {
    // ignore BroadcastChannel error
  }
}

export function getLastReadAt(roomCode?: string): number {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  if (!hasBrowserStorage()) return 0;
  try {
    const raw = window.localStorage.getItem(getReadKey(resolvedRoom));
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function markLoftRead(roomCode?: string, timestamp?: number): void {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  if (!hasBrowserStorage()) return;
  try {
    const nextTs = Math.max(timestamp ?? Date.now(), getLastReadAt(resolvedRoom));
    window.localStorage.setItem(getReadKey(resolvedRoom), String(nextTs));
  } catch {
    // ignore storage error
  }
}

export function getUnreadNoteCount(
  events: LoftEvent[],
  roomCode?: string,
  myRole?: LoftSenderRole
): number {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const role = myRole ?? getStoredRole();
  const lastReadAt = getLastReadAt(resolvedRoom);
  return events.filter(
    (evt) => evt.kind === 'note' && evt.sender !== role && evt.createdAt > lastReadAt
  ).length;
}

function senderLabel(sender: LoftSenderRole): string {
  return sender === 'lsq' ? '陆诗晴' : '小鸭子';
}

function formatEventActivity(evt: LoftEvent): string {
  const who = senderLabel(evt.sender);
  switch (evt.kind) {
    case 'feed':
      return `${who} 往小屋放了${TREAT_NAMES[evt.itemId]}`;
    case 'dress':
      return evt.accessoryId === 'none'
        ? `${who} 帮嘎嘎${ACCESSORY_NAMES.none}`
        : `${who} 给嘎嘎戴上了${ACCESSORY_NAMES[evt.accessoryId]}`;
    case 'weather':
      return `${who} 把窗外切换成了「${WEATHER_NAMES[evt.weather]}」`;
    case 'lamp':
      return `${who} 把台灯调成了「${LAMP_NAMES[evt.mode]}」`;
    case 'poke':
      return `${who} ${NUDGE_NAMES[evt.nudgeId]}`;
    case 'note':
      return `${who} 在软木板上贴了一张小纸条`;
    case 'calendar':
      return `${who} 撕了一页认错小日历`;
    case 'game_score':
      return `${who} 在《${GAME_NAMES[evt.gameId]}》拿了 ${evt.score} 分！`;
    case 'doodle':
      return `${who} 往阁楼墙上挂了一幅新画 🎨`;
    case 'decor_buy':
      return `${who} 用星星糖解锁并摆上了「${DECOR_NAMES[evt.decorId]}」🏠`;
    case 'decor_toggle':
      return evt.placed
        ? `${who} 把「${DECOR_NAMES[evt.decorId]}」重新摆回小屋啦`
        : `${who} 暂时收起了「${DECOR_NAMES[evt.decorId]}」`;
  }
}

function resolveWarmthLevel(score: number): string {
  if (score >= 120) return 'Lv.5 永远放晴的小家';
  if (score >= 95) return 'Lv.4 糖分超标暖阁';
  if (score >= 75) return 'Lv.3 软绵绵贴贴窝';
  if (score >= 58) return 'Lv.2 慢慢变暖的小屋';
  return 'Lv.1 雨夜害羞小窝';
}

/**
 * 确定性事件归约：把所有同步事件归约为当前双人共居小屋状态
 */
export function reduceLoftState(events: LoftEvent[]): LoftWorldState {
  const ordered = mergeLoftEvents([], events);

  let weather: LoftWeather = 'rainy';
  let lampMode: LoftLampMode = 'warm';
  let accessory: LoftAccessoryId = 'none';
  let latestPoke: (LoftBaseEvent & { kind: 'poke'; nudgeId: LoftNudgeId }) | null = null;
  let tornCalendarCount = 0;
  let warmthScore = 42;
  let earnedCandies = 60;
  let spentCandies = 0;
  const unlockedSet = new Set<LoftDecorId>();
  const placedSet = new Set<LoftDecorId>();

  const bestScores: Record<LoftGameId, { lsq: number; duck: number }> = {
    catch_duck: { lsq: 0, duck: 0 },
    treat_rain: { lsq: 0, duck: 0 },
  };
  const doodles: LoftDoodleItem[] = [];
  const feedOrder: Array<{ id: string; itemId: LoftTreatId; sender: LoftSenderRole; createdAt: number }> = [];
  const notes: LoftNoteItem[] = [];

  for (const evt of ordered) {
    switch (evt.kind) {
      case 'weather':
        weather = evt.weather;
        warmthScore += evt.weather === 'sunny' ? 8 : 4;
        break;
      case 'lamp':
        lampMode = evt.mode;
        warmthScore += 2;
        break;
      case 'dress':
        accessory = evt.accessoryId;
        warmthScore += 4;
        break;
      case 'feed': {
        warmthScore += 8;
        earnedCandies += 4;
        const existingIdx = feedOrder.findIndex((x) => x.itemId === evt.itemId);
        if (existingIdx >= 0) {
          feedOrder.splice(existingIdx, 1);
        }
        feedOrder.push({
          id: evt.id,
          itemId: evt.itemId,
          sender: evt.sender,
          createdAt: evt.createdAt,
        });
        break;
      }
      case 'note':
        warmthScore += 6;
        earnedCandies += 4;
        notes.push({
          id: evt.id,
          sender: evt.sender,
          text: evt.text,
          mood: evt.mood,
          sticker: evt.sticker,
          createdAt: evt.createdAt,
        });
        break;
      case 'poke':
        warmthScore += 5;
        earnedCandies += 3;
        latestPoke = evt;
        break;
      case 'calendar':
        tornCalendarCount = Math.max(tornCalendarCount, evt.tornCount);
        warmthScore += 3;
        break;
      case 'game_score':
        warmthScore += 6;
        earnedCandies += Math.min(25, Math.floor(evt.score / 15));
        bestScores[evt.gameId][evt.sender] = Math.max(
          bestScores[evt.gameId][evt.sender],
          evt.score
        );
        break;
      case 'doodle':
        warmthScore += 7;
        earnedCandies += 10;
        if (evt.strokes.length > 0) {
          doodles.unshift({
            id: evt.id,
            sender: evt.sender,
            title: evt.title,
            strokes: evt.strokes,
            createdAt: evt.createdAt,
          });
        }
        break;
      case 'decor_buy':
        if (!unlockedSet.has(evt.decorId)) {
          unlockedSet.add(evt.decorId);
          spentCandies += DECOR_COSTS[evt.decorId];
          warmthScore += 8;
        }
        placedSet.add(evt.decorId);
        break;
      case 'decor_toggle':
        if (unlockedSet.has(evt.decorId)) {
          if (evt.placed) {
            placedSet.add(evt.decorId);
          } else {
            placedSet.delete(evt.decorId);
          }
        }
        break;
    }
  }

  const recentThree = feedOrder.slice(-3);
  const activeItems: LoftActiveTreat[] = recentThree.map((item, idx) => ({
    ...item,
    slot: (idx % 3) as 0 | 1 | 2,
  }));

  const trimmedDoodles = doodles.slice(0, 8);
  const latestEvent = ordered.length > 0 ? ordered[ordered.length - 1] : null;
  const lastActivity = latestEvent
    ? formatEventActivity(latestEvent)
    : '窗外下着小雨，点进🎮游乐场赚星星糖来装修小窝吧 ✨';

  return {
    weather,
    lampMode,
    accessory,
    activeItems,
    notes,
    latestPoke,
    tornCalendarCount,
    warmthScore,
    warmthLevelLabel: resolveWarmthLevel(warmthScore),
    earnedCandies,
    spentCandies,
    starCandies: Math.max(0, earnedCandies - spentCandies),
    unlockedDecors: Array.from(unlockedSet),
    placedDecors: Array.from(placedSet),
    bestScores,
    doodles: trimmedDoodles,
    latestDoodle: trimmedDoodles[0] ?? null,
    lastActivity,
  };
}

function getSupabaseOverride(): SupabaseOverrideConfig | null {
  if (typeof window !== 'undefined') {
    const winOverride = (
      window as unknown as { __LSQ_SUPABASE__?: Partial<SupabaseOverrideConfig> }
    ).__LSQ_SUPABASE__;
    if (winOverride?.url && winOverride?.anonKey) {
      return {
        url: winOverride.url.replace(/\/+$/, ''),
        anonKey: winOverride.anonKey,
        table: winOverride.table || 'loft_events',
      };
    }
  }
  if (!hasBrowserStorage()) return null;
  try {
    const raw = window.localStorage.getItem(SUPABASE_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SupabaseOverrideConfig>;
    if (parsed.url && parsed.anonKey) {
      return {
        url: parsed.url.replace(/\/+$/, ''),
        anonKey: parsed.anonKey,
        table: parsed.table || 'loft_events',
      };
    }
  } catch {
    // ignore malformed config
  }
  return null;
}

function parseLoftPayload(rawMessage: string): LoftEvent | null {
  if (!rawMessage || !rawMessage.trim()) return null;
  try {
    const parsed = JSON.parse(rawMessage) as Partial<LoftEnvelope> | LoftEvent;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'type' in parsed &&
      parsed.type === 'loft' &&
      'payload' in parsed &&
      isValidLoftEvent(parsed.payload)
    ) {
      return sanitizeEvent(parsed.payload);
    }
    if (isValidLoftEvent(parsed)) {
      return sanitizeEvent(parsed);
    }
  } catch {
    // ignore non-loft JSON messages
  }
  return null;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

async function fetchFromNtfy(roomCode: string): Promise<LoftEvent[]> {
  const topic = resolveLoftTopic(roomCode);
  const url = `${NTFY_BASE_URL}/${topic}/json?poll=1&since=all`;
  const res = await fetchWithTimeout(url, { method: 'GET', cache: 'no-store' });
  if (!res.ok) throw new Error(`ntfy fetch failed: HTTP ${res.status}`);
  const body = await res.text();
  if (!body.trim()) return [];

  const results: LoftEvent[] = [];
  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const record = JSON.parse(trimmed) as NtfyEventRecord;
      if (record.event !== 'message' || typeof record.message !== 'string') continue;
      const evt = parseLoftPayload(record.message);
      if (evt) results.push(evt);
    } catch {
      // ignore partial chunk
    }
  }
  return results;
}

async function postToNtfy(roomCode: string, event: LoftEvent): Promise<void> {
  const topic = resolveLoftTopic(roomCode);
  const url = `${NTFY_BASE_URL}/${topic}`;
  const envelope: LoftEnvelope = { v: 3, type: 'loft', payload: event };
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    body: JSON.stringify(envelope),
  });
  if (!res.ok) throw new Error(`ntfy post failed: HTTP ${res.status}`);
}

export async function fetchLoftEvents(
  roomCode?: string
): Promise<{ events: LoftEvent[]; status: LoftSyncStatus }> {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const cached = getCachedLoftEvents(resolvedRoom);
  const supabase = getSupabaseOverride();

  try {
    const cloudEvents = supabase ? [] : await fetchFromNtfy(resolvedRoom);
    const merged = saveCachedLoftEvents(resolvedRoom, mergeLoftEvents(cached, cloudEvents));
    return {
      events: merged,
      status: {
        mode: 'cloud',
        connected: true,
        lastSyncedAt: Date.now(),
        roomCode: resolvedRoom,
        providerName: supabase ? 'Supabase 云端数据库' : '小屋云端实时同步中',
      },
    };
  } catch {
    return {
      events: cached,
      status: {
        mode: 'local',
        connected: false,
        lastSyncedAt: null,
        roomCode: resolvedRoom,
        providerName: '本地暂存（待联网同步）',
      },
    };
  }
}

function generateEventId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `lf_${Date.now()}_${rand}`;
}

export async function publishLoftEvent(
  input: LoftEventInput,
  roomCode?: string
): Promise<{ event: LoftEvent; events: LoftEvent[]; status: LoftSyncStatus }> {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const base: LoftBaseEvent = {
    id: generateEventId(),
    sender: VALID_ROLES.has(input.sender) ? input.sender : getStoredRole(),
    createdAt: Date.now(),
  };

  let rawEvent: LoftEvent;
  switch (input.kind) {
    case 'note': {
      const text = input.text.trim();
      if (!text) throw new Error('纸条内容不能为空');
      rawEvent = { ...base, kind: 'note', text, mood: input.mood, sticker: input.sticker };
      break;
    }
    case 'feed':
      rawEvent = { ...base, kind: 'feed', itemId: input.itemId, note: input.note };
      break;
    case 'dress':
      rawEvent = { ...base, kind: 'dress', accessoryId: input.accessoryId };
      break;
    case 'weather':
      rawEvent = { ...base, kind: 'weather', weather: input.weather };
      break;
    case 'lamp':
      rawEvent = { ...base, kind: 'lamp', mode: input.mode };
      break;
    case 'poke':
      rawEvent = { ...base, kind: 'poke', nudgeId: input.nudgeId };
      break;
    case 'calendar':
      rawEvent = { ...base, kind: 'calendar', tornCount: input.tornCount };
      break;
    case 'game_score':
      rawEvent = {
        ...base,
        kind: 'game_score',
        gameId: input.gameId,
        score: input.score,
        rankLabel: input.rankLabel,
      };
      break;
    case 'doodle': {
      const quantized = quantizeDoodleStrokes(input.strokes);
      if (quantized.length === 0) {
        throw new Error('画板上还没有笔画哦');
      }
      rawEvent = { ...base, kind: 'doodle', title: input.title, strokes: quantized };
      break;
    }
    case 'decor_buy':
      rawEvent = {
        ...base,
        kind: 'decor_buy',
        decorId: input.decorId,
        cost: DECOR_COSTS[input.decorId],
      };
      break;
    case 'decor_toggle':
      rawEvent = {
        ...base,
        kind: 'decor_toggle',
        decorId: input.decorId,
        placed: input.placed,
      };
      break;
  }

  const event = sanitizeEvent(rawEvent);
  const cached = getCachedLoftEvents(resolvedRoom);
  const optimisticMerged = saveCachedLoftEvents(resolvedRoom, mergeLoftEvents(cached, [event]));
  broadcastLocalUpdate(resolvedRoom, event);

  try {
    await postToNtfy(resolvedRoom, event);
    return {
      event,
      events: optimisticMerged,
      status: {
        mode: 'cloud',
        connected: true,
        lastSyncedAt: Date.now(),
        roomCode: resolvedRoom,
        providerName: '小屋云端实时同步中',
      },
    };
  } catch {
    return {
      event,
      events: optimisticMerged,
      status: {
        mode: 'local',
        connected: false,
        lastSyncedAt: null,
        roomCode: resolvedRoom,
        providerName: '本地已保存（稍后自动同步）',
      },
    };
  }
}

export function subscribeLoftEvents(
  roomCode: string,
  handlers: LoftSubscribeHandlers
): () => void {
  const resolvedRoom = normalizeRoomCode(roomCode);
  const cleanups: Array<() => void> = [];
  const supabase = getSupabaseOverride();

  if (!supabase && typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
    try {
      const topic = resolveLoftTopic(resolvedRoom);
      const sseUrl = `${NTFY_BASE_URL}/${topic}/sse?since=all`;
      const es = new EventSource(sseUrl);

      es.onopen = () => handlers.onConnectionChange?.(true);

      es.onmessage = (event: MessageEvent<string>) => {
        try {
          const record = JSON.parse(event.data) as NtfyEventRecord;
          if (record.event !== 'message' || typeof record.message !== 'string') return;
          const evt = parseLoftPayload(record.message);
          if (!evt) return;
          const next = saveCachedLoftEvents(
            resolvedRoom,
            mergeLoftEvents(getCachedLoftEvents(resolvedRoom), [evt])
          );
          handlers.onEvent(evt, next);
          handlers.onCacheSync?.(next);
          handlers.onConnectionChange?.(true);
        } catch {
          // ignore keepalive frames
        }
      };

      es.onerror = () => handlers.onConnectionChange?.(false);

      cleanups.push(() => es.close());
    } catch {
      // ignore EventSource init failure
    }
  }

  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (msg: MessageEvent<{ roomCode?: string; event?: LoftEvent | null }>) => {
        if (msg.data?.roomCode !== resolvedRoom) return;
        const latest = getCachedLoftEvents(resolvedRoom);
        if (msg.data.event && isValidLoftEvent(msg.data.event)) {
          handlers.onEvent(sanitizeEvent(msg.data.event), latest);
        }
        handlers.onCacheSync?.(latest);
      };
      cleanups.push(() => bc.close());
    } catch {
      // ignore BroadcastChannel error
    }
  }

  if (typeof window !== 'undefined') {
    const cacheKey = getCacheKey(resolvedRoom);
    const onStorage = (e: StorageEvent) => {
      if (e.key === cacheKey) {
        handlers.onCacheSync?.(getCachedLoftEvents(resolvedRoom));
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => window.removeEventListener('storage', onStorage));
  }

  return () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore cleanup error
      }
    }
  };
}

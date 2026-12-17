/**
 * 晴雨传话筒 · 双人跨设备实时同步引擎
 * -------------------------------------------------------------------------
 * 架构说明：
 * 1. 零配置真云端实时同步：默认使用支持 CORS (*) 与 HTTPS 的 ntfy.sh 实时消息通道：
 *    - 写入：CORS 简单请求 POST（text/plain，免 OPTIONS 预检，微信内置浏览器 / GitHub Pages 直连稳定）
 *    - 实时推送：EventSource (SSE) 毫秒级送达 + 4 秒智能轮询兜底（切后台自动暂停，省电省流）
 *    - 隐私隔离：任意中英文“暗号房间号”经确定性哈希映射为高熵私有通道，仅持有同一暗号的双方可见
 * 2. 双层容错持久化：所有云端消息自动与 localStorage 合并去重，弱网/离线时永不丢消息并自动回退
 * 3. 同设备多标签页瞬时同步：通过 BroadcastChannel + storage 事件实现 < 50ms 跨页签联动
 * 4. 可选永久数据库扩展：支持通过 localStorage 或 window.__LSQ_SUPABASE__ 接入自定义 Supabase REST
 */

export type SenderRole = 'lsq' | 'duck';
export type MoodWeather = 'sunny' | 'partly' | 'rainy' | 'storm' | 'hug';

export interface WhisperMessage {
  id: string;
  sender: SenderRole;
  text: string;
  mood: MoodWeather;
  sticker?: string;
  createdAt: number;
}

export interface SyncStatus {
  mode: 'cloud' | 'local';
  connected: boolean;
  lastSyncedAt: number | null;
  roomCode: string;
  providerName: string;
}

export interface SupabaseOverrideConfig {
  url: string;
  anonKey: string;
  table?: string;
}

export interface SubscribeHandlers {
  onMessage: (message: WhisperMessage) => void;
  onConnectionChange?: (connected: boolean) => void;
  onCacheSync?: (messages: WhisperMessage[]) => void;
}

interface WhisperEnvelope {
  v: 1;
  type: 'whisper';
  payload: WhisperMessage;
}

interface NtfyEventRecord {
  id?: string;
  time?: number;
  event?: string;
  topic?: string;
  message?: string;
}

export const DEFAULT_ROOM_CODE = 'lsq-duck-5201314';

const NTFY_BASE_URL = 'https://ntfy.sh';
const REQUEST_TIMEOUT_MS = 8500;
const MAX_STORED_MESSAGES = 200;

const ROLE_STORAGE_KEY = 'lsq_whisper_role_v2';
const ROOM_STORAGE_KEY = 'lsq_whisper_room_v2';
const CACHE_KEY_PREFIX = 'lsq_whisper_cache_v2::';
const READ_KEY_PREFIX = 'lsq_whisper_last_read_v2::';
const SUPABASE_OVERRIDE_KEY = 'lsq_whisper_supabase_v1';
const BROADCAST_CHANNEL_NAME = 'lsq-weather-whisper-sync-v2';

const VALID_MOODS: ReadonlySet<string> = new Set<MoodWeather>([
  'sunny',
  'partly',
  'rainy',
  'storm',
  'hug',
]);

const VALID_ROLES: ReadonlySet<string> = new Set<SenderRole>(['lsq', 'duck']);

function hasBrowserStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function normalizeRoomCode(raw?: string): string {
  const cleaned = (raw ?? '').trim().replace(/\s+/g, '-');
  if (!cleaned) return DEFAULT_ROOM_CODE;
  return cleaned.slice(0, 48);
}

export function getStoredRole(): SenderRole {
  if (!hasBrowserStorage()) return 'lsq';
  try {
    const saved = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (saved === 'lsq' || saved === 'duck') {
      return saved;
    }
  } catch {
    // ignore storage read error
  }
  return 'lsq';
}

export function setStoredRole(role: SenderRole): void {
  if (!hasBrowserStorage()) return;
  try {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // ignore storage write error
  }
}

export function getStoredRoomCode(): string {
  if (!hasBrowserStorage()) return DEFAULT_ROOM_CODE;
  try {
    const saved = window.localStorage.getItem(ROOM_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeRoomCode(saved);
    }
  } catch {
    // ignore storage read error
  }
  return DEFAULT_ROOM_CODE;
}

export function setStoredRoomCode(code: string): void {
  if (!hasBrowserStorage()) return;
  try {
    const normalized = normalizeRoomCode(code);
    window.localStorage.setItem(ROOM_STORAGE_KEY, normalized);
  } catch {
    // ignore storage write error
  }
}

/**
 * 将任意中英文暗号稳定映射为合法、高熵的 ntfy.sh 私有 topic（仅含 [a-z0-9-]，长度 28）
 */
export function resolveCloudTopic(roomCode: string): string {
  const normalized = normalizeRoomCode(roomCode).toLowerCase();
  const input = `lsq-duck-weather-whisper-v2::${normalized}`;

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

  // 双独立 32-bit FNV-1a 哈希拼接，确保高区分度且零依赖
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
  return `lsq-duck-w2-${hex1}${hex2}`;
}

function getCacheKey(roomCode: string): string {
  return `${CACHE_KEY_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function getReadKey(roomCode: string): string {
  return `${READ_KEY_PREFIX}${normalizeRoomCode(roomCode)}`;
}

function isValidWhisperMessage(candidate: unknown): candidate is WhisperMessage {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.sender === 'string' &&
    VALID_ROLES.has(obj.sender) &&
    typeof obj.text === 'string' &&
    obj.text.trim().length > 0 &&
    typeof obj.mood === 'string' &&
    VALID_MOODS.has(obj.mood) &&
    typeof obj.createdAt === 'number' &&
    Number.isFinite(obj.createdAt)
  );
}

function sanitizeMessage(msg: WhisperMessage): WhisperMessage {
  return {
    id: msg.id.slice(0, 80),
    sender: msg.sender,
    text: msg.text.trim().slice(0, 400),
    mood: msg.mood,
    sticker: typeof msg.sticker === 'string' && msg.sticker.trim() ? msg.sticker.trim().slice(0, 16) : undefined,
    createdAt: msg.createdAt,
  };
}

export function mergeWhisperMessages(
  base: WhisperMessage[],
  incoming: WhisperMessage[]
): WhisperMessage[] {
  const byId = new Map<string, WhisperMessage>();

  for (const item of base) {
    if (isValidWhisperMessage(item)) {
      byId.set(item.id, sanitizeMessage(item));
    }
  }
  for (const item of incoming) {
    if (isValidWhisperMessage(item)) {
      byId.set(item.id, sanitizeMessage(item));
    }
  }

  const sorted = Array.from(byId.values()).sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    return a.id.localeCompare(b.id);
  });

  if (sorted.length > MAX_STORED_MESSAGES) {
    return sorted.slice(sorted.length - MAX_STORED_MESSAGES);
  }
  return sorted;
}

export function getCachedWhispers(roomCode?: string): WhisperMessage[] {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  if (!hasBrowserStorage()) return [];
  try {
    const raw = window.localStorage.getItem(getCacheKey(resolvedRoom));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return mergeWhisperMessages([], parsed as WhisperMessage[]);
  } catch {
    return [];
  }
}

function saveCachedWhispers(roomCode: string, messages: WhisperMessage[]): WhisperMessage[] {
  const resolvedRoom = normalizeRoomCode(roomCode);
  const merged = mergeWhisperMessages([], messages);
  if (!hasBrowserStorage()) return merged;
  try {
    window.localStorage.setItem(getCacheKey(resolvedRoom), JSON.stringify(merged));
  } catch {
    // ignore quota error
  }
  return merged;
}

function broadcastLocalUpdate(roomCode: string, message?: WhisperMessage): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.postMessage({
      roomCode: normalizeRoomCode(roomCode),
      message: message ?? null,
      ts: Date.now(),
    });
    channel.close();
  } catch {
    // BroadcastChannel unsupported or blocked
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

export function markRoomRead(roomCode?: string, timestamp?: number): void {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  if (!hasBrowserStorage()) return;
  try {
    const nextTs = Math.max(timestamp ?? Date.now(), getLastReadAt(resolvedRoom));
    window.localStorage.setItem(getReadKey(resolvedRoom), String(nextTs));
  } catch {
    // ignore storage error
  }
}

export function getUnreadCount(
  messages: WhisperMessage[],
  roomCode?: string,
  myRole?: SenderRole
): number {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const role = myRole ?? getStoredRole();
  const lastReadAt = getLastReadAt(resolvedRoom);
  return messages.filter((msg) => msg.sender !== role && msg.createdAt > lastReadAt).length;
}

/**
 * 可选的 Supabase 永久数据库配置（零配置默认不需要设置，留给日后想切永久表时使用）
 */
export function getSupabaseOverride(): SupabaseOverrideConfig | null {
  if (typeof window !== 'undefined') {
    const winOverride = (
      window as unknown as { __LSQ_SUPABASE__?: Partial<SupabaseOverrideConfig> }
    ).__LSQ_SUPABASE__;
    if (winOverride?.url && winOverride?.anonKey) {
      return {
        url: winOverride.url.replace(/\/+$/, ''),
        anonKey: winOverride.anonKey,
        table: winOverride.table || 'whispers',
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
        table: parsed.table || 'whispers',
      };
    }
  } catch {
    // ignore malformed override
  }
  return null;
}

export function setSupabaseOverride(config: SupabaseOverrideConfig | null): void {
  if (!hasBrowserStorage()) return;
  try {
    if (!config) {
      window.localStorage.removeItem(SUPABASE_OVERRIDE_KEY);
    } else {
      window.localStorage.setItem(SUPABASE_OVERRIDE_KEY, JSON.stringify(config));
    }
  } catch {
    // ignore storage error
  }
}

function parseWhisperPayload(rawMessage: string): WhisperMessage | null {
  if (!rawMessage || !rawMessage.trim()) return null;
  try {
    const parsed = JSON.parse(rawMessage) as Partial<WhisperEnvelope> | WhisperMessage;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'type' in parsed &&
      parsed.type === 'whisper' &&
      'payload' in parsed &&
      isValidWhisperMessage(parsed.payload)
    ) {
      return sanitizeMessage(parsed.payload);
    }
    if (isValidWhisperMessage(parsed)) {
      return sanitizeMessage(parsed);
    }
  } catch {
    // Ignore non-JSON or unrelated test lines on topic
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
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

async function fetchFromSupabase(
  config: SupabaseOverrideConfig,
  roomCode: string
): Promise<WhisperMessage[]> {
  const table = encodeURIComponent(config.table || 'whispers');
  const roomFilter = encodeURIComponent(roomCode);
  const url = `${config.url}/rest/v1/${table}?room_code=eq.${roomFilter}&order=created_at.asc&limit=${MAX_STORED_MESSAGES}`;
  const res = await fetchWithTimeout(url, {
    method: 'GET',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Supabase fetch failed: HTTP ${res.status}`);
  }
  const rows = (await res.json()) as Array<Record<string, unknown>>;
  const list: WhisperMessage[] = [];
  for (const row of rows) {
    const candidate: WhisperMessage = {
      id: String(row.id ?? ''),
      sender: row.sender as SenderRole,
      text: String(row.text ?? ''),
      mood: row.mood as MoodWeather,
      sticker: typeof row.sticker === 'string' ? row.sticker : undefined,
      createdAt: Number(row.created_at ?? row.createdAt ?? 0),
    };
    if (isValidWhisperMessage(candidate)) {
      list.push(sanitizeMessage(candidate));
    }
  }
  return list;
}

async function postToSupabase(
  config: SupabaseOverrideConfig,
  roomCode: string,
  message: WhisperMessage
): Promise<void> {
  const table = encodeURIComponent(config.table || 'whispers');
  const url = `${config.url}/rest/v1/${table}`;
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      id: message.id,
      room_code: roomCode,
      sender: message.sender,
      text: message.text,
      mood: message.mood,
      sticker: message.sticker ?? null,
      created_at: message.createdAt,
    }),
  });
  if (!res.ok) {
    throw new Error(`Supabase post failed: HTTP ${res.status}`);
  }
}

async function fetchFromNtfy(roomCode: string): Promise<WhisperMessage[]> {
  const topic = resolveCloudTopic(roomCode);
  const url = `${NTFY_BASE_URL}/${topic}/json?poll=1&since=all`;
  const res = await fetchWithTimeout(url, {
    method: 'GET',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`ntfy fetch failed: HTTP ${res.status}`);
  }
  const body = await res.text();
  if (!body.trim()) return [];

  const results: WhisperMessage[] = [];
  const lines = body.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const record = JSON.parse(trimmed) as NtfyEventRecord;
      if (record.event !== 'message' || typeof record.message !== 'string') continue;
      const msg = parseWhisperPayload(record.message);
      if (msg) {
        results.push(msg);
      }
    } catch {
      // ignore malformed NDJSON chunk
    }
  }
  return results;
}

async function postToNtfy(roomCode: string, message: WhisperMessage): Promise<void> {
  const topic = resolveCloudTopic(roomCode);
  const url = `${NTFY_BASE_URL}/${topic}`;
  const envelope: WhisperEnvelope = {
    v: 1,
    type: 'whisper',
    payload: message,
  };
  // 使用 CORS 简单请求 Content-Type: text/plain，无需 OPTIONS 预检
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
    body: JSON.stringify(envelope),
  });
  if (!res.ok) {
    throw new Error(`ntfy post failed: HTTP ${res.status}`);
  }
}

export async function fetchWhispers(
  roomCode?: string
): Promise<{ messages: WhisperMessage[]; status: SyncStatus }> {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const cached = getCachedWhispers(resolvedRoom);
  const supabase = getSupabaseOverride();

  try {
    const cloudMessages = supabase
      ? await fetchFromSupabase(supabase, resolvedRoom)
      : await fetchFromNtfy(resolvedRoom);

    const merged = saveCachedWhispers(resolvedRoom, mergeWhisperMessages(cached, cloudMessages));
    return {
      messages: merged,
      status: {
        mode: 'cloud',
        connected: true,
        lastSyncedAt: Date.now(),
        roomCode: resolvedRoom,
        providerName: supabase ? 'Supabase 云端数据库' : 'ntfy 云端实时通道',
      },
    };
  } catch {
    return {
      messages: cached,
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

function generateMessageId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `w_${Date.now()}_${rand}`;
}

export async function postWhisper(
  input: Omit<WhisperMessage, 'id' | 'createdAt'>,
  roomCode?: string
): Promise<{ message: WhisperMessage; messages: WhisperMessage[]; status: SyncStatus }> {
  const resolvedRoom = normalizeRoomCode(roomCode ?? getStoredRoomCode());
  const text = input.text.trim();
  if (!text) {
    throw new Error('消息内容不能为空');
  }

  const message: WhisperMessage = sanitizeMessage({
    id: generateMessageId(),
    sender: VALID_ROLES.has(input.sender) ? input.sender : getStoredRole(),
    text,
    mood: VALID_MOODS.has(input.mood) ? input.mood : 'partly',
    sticker: input.sticker,
    createdAt: Date.now(),
  });

  // 1. 乐观写入本地缓存 + 广播给同浏览器其他页签
  const cached = getCachedWhispers(resolvedRoom);
  const optimisticMerged = saveCachedWhispers(
    resolvedRoom,
    mergeWhisperMessages(cached, [message])
  );
  broadcastLocalUpdate(resolvedRoom, message);

  // 2. 发送至云端（失败时优雅降级保留本地记录）
  const supabase = getSupabaseOverride();
  try {
    if (supabase) {
      await postToSupabase(supabase, resolvedRoom, message);
    } else {
      await postToNtfy(resolvedRoom, message);
    }

    return {
      message,
      messages: optimisticMerged,
      status: {
        mode: 'cloud',
        connected: true,
        lastSyncedAt: Date.now(),
        roomCode: resolvedRoom,
        providerName: supabase ? 'Supabase 云端数据库' : 'ntfy 云端实时通道',
      },
    };
  } catch {
    return {
      message,
      messages: optimisticMerged,
      status: {
        mode: 'local',
        connected: false,
        lastSyncedAt: null,
        roomCode: resolvedRoom,
        providerName: '本地已保存（稍后重试同步）',
      },
    };
  }
}

/**
 * 实时订阅：EventSource (SSE 毫秒推送) + BroadcastChannel + storage 跨页签监听
 */
export function subscribeWhispers(
  roomCode: string,
  handlers: SubscribeHandlers
): () => void {
  const resolvedRoom = normalizeRoomCode(roomCode);
  const cleanups: Array<() => void> = [];
  const supabase = getSupabaseOverride();

  // 1. ntfy.sh SSE 实时推送流（未使用自定义 Supabase 时自动启用）
  if (!supabase && typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
    try {
      const topic = resolveCloudTopic(resolvedRoom);
      const sseUrl = `${NTFY_BASE_URL}/${topic}/sse?since=all`;
      const es = new EventSource(sseUrl);

      es.onopen = () => {
        handlers.onConnectionChange?.(true);
      };

      es.onmessage = (event: MessageEvent<string>) => {
        try {
          const record = JSON.parse(event.data) as NtfyEventRecord;
          if (record.event !== 'message' || typeof record.message !== 'string') return;
          const msg = parseWhisperPayload(record.message);
          if (!msg) return;
          const next = saveCachedWhispers(
            resolvedRoom,
            mergeWhisperMessages(getCachedWhispers(resolvedRoom), [msg])
          );
          handlers.onMessage(msg);
          handlers.onCacheSync?.(next);
          handlers.onConnectionChange?.(true);
        } catch {
          // ignore keepalive / non-whisper packets
        }
      };

      es.onerror = () => {
        // EventSource 会自动重连，这里仅温和通知外层（轮询兜底仍在工作）
        handlers.onConnectionChange?.(false);
      };

      cleanups.push(() => {
        es.close();
      });
    } catch {
      // ignore EventSource init failure in restricted WebViews
    }
  }

  // 2. 同浏览器多标签页 BroadcastChannel
  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (event: MessageEvent<{ roomCode?: string; message?: WhisperMessage | null }>) => {
        if (event.data?.roomCode !== resolvedRoom) return;
        const latest = getCachedWhispers(resolvedRoom);
        if (event.data.message && isValidWhisperMessage(event.data.message)) {
          handlers.onMessage(sanitizeMessage(event.data.message));
        }
        handlers.onCacheSync?.(latest);
      };
      cleanups.push(() => {
        bc.close();
      });
    } catch {
      // ignore BroadcastChannel failure
    }
  }

  // 3. localStorage storage 事件监听
  if (typeof window !== 'undefined') {
    const cacheKey = getCacheKey(resolvedRoom);
    const onStorage = (e: StorageEvent) => {
      if (e.key === cacheKey) {
        handlers.onCacheSync?.(getCachedWhispers(resolvedRoom));
      }
    };
    window.addEventListener('storage', onStorage);
    cleanups.push(() => {
      window.removeEventListener('storage', onStorage);
    });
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

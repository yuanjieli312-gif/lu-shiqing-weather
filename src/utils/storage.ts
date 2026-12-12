export interface PersistedState {
  visitCount: number;
  currentAct: number;
  foundHearts: string[];
  claimedCoupons: string[];
  gachaPullCount: number;
  pigPokeCount: number;
  flowerReceived: boolean;
  lastWeatherChoice: string | null;
}

const STORAGE_KEY = 'lsq_weather_station_v1';

const DEFAULT_STATE: PersistedState = {
  visitCount: 0,
  currentAct: 1,
  foundHearts: [],
  claimedCoupons: [],
  gachaPullCount: 0,
  pigPokeCount: 0,
  flowerReceived: false,
  lastWeatherChoice: null,
};

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      foundHearts: Array.isArray(parsed.foundHearts) ? parsed.foundHearts : [],
      claimedCoupons: Array.isArray(parsed.claimedCoupons) ? parsed.claimedCoupons : [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略隐私模式或配额限制
  }
}

export function recordVisit(): { state: PersistedState; isReturning: boolean } {
  const prev = loadPersistedState();
  const isReturning = prev.visitCount >= 1;
  const next: PersistedState = {
    ...prev,
    visitCount: prev.visitCount + 1,
  };
  savePersistedState(next);
  return { state: next, isReturning };
}

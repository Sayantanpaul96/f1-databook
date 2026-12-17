// Cache Utilities for Server-Side Data Fetching

// In-memory cache with TTL (for development/serverless)
const memoryCache = new Map<string, { data: unknown; expires: number }>();

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[]; // Cache tags for invalidation
}

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expires) {
    memoryCache.delete(key);
    return null;
  }

  return entry.data as T;
}

export function setCache<T>(key: string, data: T, options: CacheOptions = {}): void {
  const { ttl = 3600 } = options; // Default 1 hour
  memoryCache.set(key, {
    data,
    expires: Date.now() + ttl * 1000,
  });
}

export function invalidateCache(key: string): void {
  memoryCache.delete(key);
}

export function invalidateByTag(tag: string): void {
  // In a real implementation, you'd maintain a tag-to-keys index
  // For now, we'll just clear all cache (simplified)
  console.warn(`Cache invalidation by tag "${tag}" not fully implemented`);
}

export function clearCache(): void {
  memoryCache.clear();
}

// Next.js cache helpers (for use in Server Components)
export const CACHE_TAGS = {
  MEETINGS: "meetings",
  MEETING: (key: number) => `meeting-${key}`,
  SESSIONS: (meetingKey: number) => `sessions-${meetingKey}`,
  DRIVERS: (sessionKey: number) => `drivers-${sessionKey}`,
  CHAMPIONSHIP_DRIVERS: (meetingKey?: number) => meetingKey ? `championship-drivers-${meetingKey}` : "championship-drivers-latest",
  CHAMPIONSHIP_TEAMS: (meetingKey?: number) => meetingKey ? `championship-teams-${meetingKey}` : "championship-teams-latest",
  LAPS: (sessionKey: number, driverNumber?: number) => driverNumber ? `laps-${sessionKey}-${driverNumber}` : `laps-${sessionKey}`,
  GRID: (sessionKey: number) => `grid-${sessionKey}`,
  RESULTS: (sessionKey: number) => `results-${sessionKey}`,
  PIT_STOPS: (sessionKey: number, driverNumber?: number) => driverNumber ? `pitstops-${sessionKey}-${driverNumber}` : `pitstops-${sessionKey}`,
  STINTS: (sessionKey: number, driverNumber?: number) => driverNumber ? `stints-${sessionKey}-${driverNumber}` : `stints-${sessionKey}`,
  WEATHER: (sessionKey: number) => `weather-${sessionKey}`,
  TRACK: (sessionKey: number) => `track-${sessionKey}`,
  RACE_CONTROL: (sessionKey: number) => `racecontrol-${sessionKey}`,
  CIRCUITS: "circuits",
  CIRCUIT: (shortName: string) => `circuit-${shortName}`,
} as const;

export function getNextCacheOptions(tags: string[], revalidate = 3600) {
  return {
    next: { revalidate, tags },
    cache: "force-cache" as const,
  };
}

export function getNoCacheOptions() {
  return {
    cache: "no-store" as const,
  };
}

// SWR-style cache key generators
export const cacheKeys = {
  meetings: (year?: number) => ["meetings", year].filter(Boolean).join(":"),
  meeting: (key: number) => ["meeting", key].join(":"),
  sessions: (meetingKey: number) => ["sessions", meetingKey].join(":"),
  drivers: (sessionKey: number) => ["drivers", sessionKey].join(":"),
  championshipDrivers: (meetingKey?: number) => ["championship", "drivers", meetingKey].filter(Boolean).join(":"),
  championshipTeams: (meetingKey?: number) => ["championship", "teams", meetingKey].filter(Boolean).join(":"),
  laps: (sessionKey: number, driverNumber?: number) => ["laps", sessionKey, driverNumber].filter(Boolean).join(":"),
  grid: (sessionKey: number) => ["grid", sessionKey].join(":"),
  results: (sessionKey: number) => ["results", sessionKey].join(":"),
  pitStops: (sessionKey: number, driverNumber?: number) => ["pitstops", sessionKey, driverNumber].filter(Boolean).join(":"),
  stints: (sessionKey: number, driverNumber?: number) => ["stints", sessionKey, driverNumber].filter(Boolean).join(":"),
  weather: (sessionKey: number) => ["weather", sessionKey].join(":"),
  track: (sessionKey: number) => ["track", sessionKey].join(":"),
  raceControl: (sessionKey: number) => ["racecontrol", sessionKey].join(":"),
  circuits: () => "circuits",
  circuit: (shortName: string) => ["circuit", shortName].join(":"),
  calendar: (year: number) => ["calendar", year].join(":"),
  race: (meetingKey: number, sessionKey?: number) => ["race", meetingKey, sessionKey].filter(Boolean).join(":"),
} as const;

// Cache statistics for health monitoring
export function getCacheStats(): { entries: number; memoryEstimateKb: number } {
  let entries = 0;
  let memoryEstimateKb = 0;
  const now = Date.now();

  for (const [, value] of memoryCache.entries()) {
    // Skip expired entries
    if (now > value.expires) continue;
    entries++;
    try {
      memoryEstimateKb += JSON.stringify(value.data).length / 1024;
    } catch {
      memoryEstimateKb += 1;
    }
  }

  return { entries, memoryEstimateKb: Math.round(memoryEstimateKb) };
}
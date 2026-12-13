// OpenF1 API Client
// Base URL: https://api.openf1.org/v1

import type {
  OpenF1Meeting,
  OpenF1Session,
  OpenF1Driver,
  OpenF1ChampionshipDriver,
  OpenF1ChampionshipTeam,
  OpenF1Lap,
  OpenF1StartingGrid,
  OpenF1SessionResult,
  OpenF1Intervals,
  OpenF1PitStops,
  OpenF1Stints,
  OpenF1TrackConditions,
  OpenF1Weather,
  OpenF1RaceControl,
  OpenF1CarData,
  OpenF1Location,
} from "./types/openf1";

const BASE_URL = "https://api.openf1.org/v1";

export interface FetchOptions {
  params?: Record<string, string | number | boolean>;
  signal?: AbortSignal;
  cache?: "force-cache" | "no-store" | "default";
  next?: { revalidate?: number; tags?: string[] };
  allow404?: boolean; // Return empty array on 404 instead of throwing
  allowRateLimit?: boolean; // Return empty array on 429 rate limit instead of throwing
  retries?: number; // Number of retry attempts for rate limits
}

async function fetchOpenF1<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { params, signal, cache = "default", next, allow404 = false, allowRateLimit = false, retries = 3 } = options;

  const searchParams = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      searchParams.append(key, String(value));
    });
  }

  const url = `${BASE_URL}/${endpoint}${searchParams.toString() ? `?${searchParams}` : ""}`;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url, {
      signal,
      cache,
      next,
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 404 && allow404) {
        return [] as unknown as T;
      }
      if (response.status === 429 && (allowRateLimit || attempt < retries)) {
        // Exponential backoff for rate limits
        const delay = Math.min(1000 * Math.pow(2, attempt), 10000) + Math.random() * 500;
        await new Promise(resolve => setTimeout(resolve, delay));
        lastError = new Error(`OpenF1 API rate limited (429)`);
        continue;
      }
      const error = await response.text().catch(() => "Unknown error");
      throw new Error(`OpenF1 API error (${response.status}): ${error}`);
    }

    return response.json();
  }

  // If we exhausted retries for rate limit
  if (allowRateLimit) {
    return [] as unknown as T;
  }

  throw lastError || new Error("OpenF1 API request failed after retries");
}

// Meetings (Events)
export async function getMeetings(options?: FetchOptions & { year?: number }): Promise<OpenF1Meeting[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.year) params.year = options.year;
  return fetchOpenF1("meetings", { ...options, params });
}

export async function getMeeting(meetingKey: number, options?: FetchOptions): Promise<OpenF1Meeting | null> {
  const meetings = await fetchOpenF1<OpenF1Meeting[]>("meetings", {
    ...options,
    params: { meeting_key: meetingKey }
  });
  return meetings[0] ?? null;
}

// Sessions
export async function getSessions(options?: FetchOptions & {
  meetingKey?: number;
  sessionType?: string;
  year?: number;
}): Promise<OpenF1Session[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.meetingKey) params.meeting_key = options.meetingKey;
  if (options?.sessionType) params.session_type = options.sessionType;
  if (options?.year) params.year = options.year;
  return fetchOpenF1("sessions", { ...options, params });
}

export async function getSession(sessionKey: number, options?: FetchOptions): Promise<OpenF1Session | null> {
  const sessions = await fetchOpenF1<OpenF1Session[]>("sessions", {
    ...options,
    params: { session_key: sessionKey }
  });
  return sessions[0] ?? null;
}

// Drivers (for a session)
export async function getDrivers(sessionKey: number, options?: FetchOptions): Promise<OpenF1Driver[]> {
  return fetchOpenF1("drivers", { ...options, params: { session_key: sessionKey } });
}

export async function getDriver(driverNumber: number, sessionKey: number, options?: FetchOptions): Promise<OpenF1Driver | null> {
  const drivers = await fetchOpenF1<OpenF1Driver[]>("drivers", {
    ...options,
    params: { driver_number: driverNumber, session_key: sessionKey }
  });
  return drivers[0] ?? null;
}

// Championship Drivers (season standings)
export async function getChampionshipDrivers(options?: FetchOptions & { meetingKey?: number }): Promise<OpenF1ChampionshipDriver[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.meetingKey) params.meeting_key = options.meetingKey;
  return fetchOpenF1("championship_drivers", { ...options, params });
}

// Championship Teams (season standings)
export async function getChampionshipTeams(options?: FetchOptions & { meetingKey?: number }): Promise<OpenF1ChampionshipTeam[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.meetingKey) params.meeting_key = options.meetingKey;
  return fetchOpenF1("championship_teams", { ...options, params });
}

// Laps
export async function getLaps(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
  lapNumber?: number;
}): Promise<OpenF1Lap[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  if (options?.lapNumber) params.lap_number = options.lapNumber;
  return fetchOpenF1("laps", { ...options, params });
}

// Starting Grid
export async function getStartingGrid(sessionKey: number, options?: FetchOptions): Promise<OpenF1StartingGrid[]> {
  return fetchOpenF1("starting_grid", { ...options, params: { session_key: sessionKey } });
}

// Session Results
export async function getSessionResults(sessionKey: number, options?: FetchOptions): Promise<OpenF1SessionResult[]> {
  return fetchOpenF1("session_result", { ...options, params: { session_key: sessionKey } });
}

// Intervals (live timing)
export async function getIntervals(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
}): Promise<OpenF1Intervals[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  return fetchOpenF1("intervals", { ...options, params });
}

// Pit Stops
export async function getPitStops(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
}): Promise<OpenF1PitStops[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  return fetchOpenF1("pit_stops", { ...options, params });
}

// Stints
export async function getStints(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
}): Promise<OpenF1Stints[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  return fetchOpenF1("stints", { ...options, params });
}

// Track Conditions
export async function getTrackConditions(sessionKey: number, options?: FetchOptions): Promise<OpenF1TrackConditions[]> {
  return fetchOpenF1("track_conditions", { ...options, params: { session_key: sessionKey } });
}

// Weather
export async function getWeather(sessionKey: number, options?: FetchOptions): Promise<OpenF1Weather[]> {
  return fetchOpenF1("weather", { ...options, params: { session_key: sessionKey } });
}

// Race Control
export async function getRaceControl(sessionKey: number, options?: FetchOptions): Promise<OpenF1RaceControl[]> {
  return fetchOpenF1("race_control", { ...options, params: { session_key: sessionKey } });
}

// Car Data (telemetry)
export async function getCarData(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
}): Promise<OpenF1CarData[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  return fetchOpenF1("car_data", { ...options, params });
}

// Location Data (telemetry)
export async function getLocationData(options?: FetchOptions & {
  sessionKey?: number;
  driverNumber?: number;
}): Promise<OpenF1Location[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.sessionKey) params.session_key = options.sessionKey;
  if (options?.driverNumber) params.driver_number = options.driverNumber;
  return fetchOpenF1("location", { ...options, params });
}


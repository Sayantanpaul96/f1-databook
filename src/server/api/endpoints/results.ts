// Race Results Endpoints

import {
  getLaps,
  getStartingGrid,
  getSessionResults,
  getPitStops,
  getStints,
  getTrackConditions,
  getWeather,
  getRaceControl
} from "../client";
import {
  validateLaps,
  validateStartingGrid,
  validateSessionResults,
  validatePitStops,
  validateStints,
  validateTrackConditions,
  validateWeather,
  validateRaceControl,
  Lap,
  StartingGrid,
  SessionResult,
  PitStops,
  Stints,
  TrackConditions,
  Weather,
  RaceControl
} from "../validation/openf1";
import type { FetchOptions } from "../client";

function withRateLimit(options?: FetchOptions): FetchOptions {
  return { ...options, allowRateLimit: true, allow404: true, retries: options?.retries ?? 3 };
}

export async function fetchLaps(sessionKey: number, driverNumber?: number, options?: FetchOptions): Promise<Lap[]> {
  const data = await getLaps({ sessionKey, driverNumber, cache: "force-cache", next: { revalidate: 3600, tags: [`laps-${sessionKey}${driverNumber ? `-${driverNumber}` : ""}`] }, allow404: true, ...withRateLimit(options) });
  return validateLaps(data);
}

export async function fetchFastestLap(sessionKey: number, options?: FetchOptions): Promise<Lap | null> {
  const laps = await fetchLaps(sessionKey, undefined, options);
  const validLaps = laps.filter(lap => !lap.is_pit_out_lap);
  if (validLaps.length === 0) return null;
  return validLaps.reduce((fastest, lap) => lap.lap_duration < fastest.lap_duration ? lap : fastest);
}

export async function fetchDriverLaps(sessionKey: number, driverNumber: number, options?: FetchOptions): Promise<Lap[]> {
  return fetchLaps(sessionKey, driverNumber, options);
}

export async function fetchStartingGrid(sessionKey: number, options?: FetchOptions): Promise<StartingGrid[]> {
  const data = await getStartingGrid(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`grid-${sessionKey}`] }, ...withRateLimit(options) });
  return validateStartingGrid(data);
}

export async function fetchSessionResults(sessionKey: number, options?: FetchOptions): Promise<SessionResult[]> {
  const data = await getSessionResults(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`results-${sessionKey}`] }, allow404: true, ...withRateLimit(options) });
  return validateSessionResults(data);
}

export async function fetchPitStops(sessionKey: number, driverNumber?: number, options?: FetchOptions): Promise<PitStops[]> {
  const data = await getPitStops({ sessionKey, driverNumber, cache: "force-cache", next: { revalidate: 3600, tags: [`pitstops-${sessionKey}${driverNumber ? `-${driverNumber}` : ""}`] }, allow404: true, ...withRateLimit(options) });
  return validatePitStops(data);
}

export async function fetchStints(sessionKey: number, driverNumber?: number, options?: FetchOptions): Promise<Stints[]> {
  const data = await getStints({ sessionKey, driverNumber, cache: "force-cache", next: { revalidate: 3600, tags: [`stints-${sessionKey}${driverNumber ? `-${driverNumber}` : ""}`] }, allow404: true, ...withRateLimit(options) });
  return validateStints(data);
}

export async function fetchTrackConditions(sessionKey: number, options?: FetchOptions): Promise<TrackConditions[]> {
  const data = await getTrackConditions(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`track-${sessionKey}`] }, ...withRateLimit(options) });
  return validateTrackConditions(data);
}

export async function fetchWeather(sessionKey: number, options?: FetchOptions): Promise<Weather[]> {
  const data = await getWeather(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`weather-${sessionKey}`] }, ...withRateLimit(options) });
  return validateWeather(data);
}

export async function fetchRaceControl(sessionKey: number, options?: FetchOptions): Promise<RaceControl[]> {
  const data = await getRaceControl(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`racecontrol-${sessionKey}`] }, ...withRateLimit(options) });
  return validateRaceControl(data);
}
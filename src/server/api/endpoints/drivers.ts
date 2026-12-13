// Drivers Endpoints

import { getDrivers, getDriver, getChampionshipDrivers, getChampionshipTeams } from "../client";
import { validateDrivers, validateChampionshipDrivers, validateChampionshipTeams, Driver, ChampionshipDriver, ChampionshipTeam } from "../validation/openf1";
import type { FetchOptions } from "../client";

function withRateLimit(options?: FetchOptions): FetchOptions {
  return { ...options, allowRateLimit: true, allow404: true, retries: options?.retries ?? 3 };
}

export async function fetchDriversBySession(sessionKey: number, options?: FetchOptions): Promise<Driver[]> {
  const data = await getDrivers(sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`drivers-session-${sessionKey}`] }, allow404: true, ...withRateLimit(options) });
  return validateDrivers(data);
}

export async function fetchDriver(driverNumber: number, sessionKey: number, options?: FetchOptions): Promise<Driver | null> {
  const driver = await getDriver(driverNumber, sessionKey, { cache: "force-cache", next: { revalidate: 3600, tags: [`driver-${driverNumber}-${sessionKey}`] }, allow404: true, ...withRateLimit(options) });
  return driver;
}

export async function fetchChampionshipDrivers(meetingKey?: number, options?: FetchOptions): Promise<ChampionshipDriver[]> {
  const data = await getChampionshipDrivers({
    meetingKey,
    cache: "force-cache",
    next: {
      revalidate: 3600,
      tags: meetingKey ? [`championship-drivers-${meetingKey}`] : ["championship-drivers-latest"]
    },
    ...withRateLimit(options)
  });
  return validateChampionshipDrivers(data);
}

export async function fetchChampionshipTeams(meetingKey?: number, options?: FetchOptions): Promise<ChampionshipTeam[]> {
  const data = await getChampionshipTeams({
    meetingKey,
    cache: "force-cache",
    next: {
      revalidate: 3600,
      tags: meetingKey ? [`championship-teams-${meetingKey}`] : ["championship-teams-latest"]
    },
    ...withRateLimit(options)
  });
  return validateChampionshipTeams(data);
}

// Get latest championship standings (most recent meeting)
export async function fetchLatestChampionshipDrivers(): Promise<ChampionshipDriver[]> {
  // First get all meetings to find the latest one
  const meetings = await import("./meetings").then(m => m.fetchMeetings());
  const latestMeeting = meetings.reduce((latest, m) =>
    new Date(m.date_start) > new Date(latest.date_start) ? m : latest
  );
  return fetchChampionshipDrivers(latestMeeting.meeting_key);
}

export async function fetchLatestChampionshipTeams(): Promise<ChampionshipTeam[]> {
  const meetings = await import("./meetings").then(m => m.fetchMeetings());
  const latestMeeting = meetings.reduce((latest, m) =>
    new Date(m.date_start) > new Date(latest.date_start) ? m : latest
  );
  return fetchChampionshipTeams(latestMeeting.meeting_key);
}
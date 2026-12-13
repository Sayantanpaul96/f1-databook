// Races Domain Service
// Handles individual race/grand prix data and results

import { fetchMeeting, fetchMeetings, fetchSessionsByMeeting } from "../api/endpoints/meetings";
import { fetchDriversBySession } from "../api/endpoints/drivers";
import { fetchLaps, fetchFastestLap, fetchPitStops, fetchStints, fetchTrackConditions, fetchWeather, fetchRaceControl, fetchSessionResults, fetchStartingGrid } from "../api/endpoints/results";
import { getDriver } from "./drivers";
import { getTeam } from "./teams";
import { getCircuit } from "./circuits";

export interface RaceResult {
  position: number;
  driverId: string;
  driverNumber: number;
  driverName: string;
  driverCode: string;
  teamId: string;
  teamName: string;
  teamColour: string;
  nationality: string;
  laps: number;
  gap: string;
  interval: string;
  status: string;
  points: number;
  grid: number;
  fastestLap: boolean;
  fastestLapTime?: number;
  fastestLapLap?: number;
  pitStops: number;
  tyreStrategy: Array<{ compound: string; laps: number; stint: number }>;
}

export interface RaceSession {
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  location: string;
  date: string;
  year: number;
  round: number;
  totalLaps: number;
  raceDistance: number;
  results: RaceResult[];
  fastestLap: {
    driver: string;
    team: string;
    time: number;
    lap: number;
  } | null;
  polePosition: {
    driver: string;
    team: string;
    time: number;
  } | null;
  weather: {
    airTemp: number;
    trackTemp: number;
    humidity: number;
    condition: string;
  } | null;
  safetyCars: number;
  redFlags: number;
  attendance?: number;
}

export interface RaceCalendarEvent {
  round: number;
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  countryCode: string;
  location: string;
  date: string;
  year: number;
  sessionType: string;
  isSprint: boolean;
  hasOccurred: boolean;
}

export async function getRaceCalendar(year: number): Promise<RaceCalendarEvent[]> {
  try {
    // Use retries: 0 for static generation to avoid timeouts
    const meetings = await fetchMeetings(year, { retries: 0 });
    const seasonMeetings = meetings.filter(m => m.year === year).sort((a, b) =>
      new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
    );

    const events: RaceCalendarEvent[] = [];

    for (let i = 0; i < seasonMeetings.length; i++) {
      const meeting = seasonMeetings[i];
      const sessions = await fetchSessionsByMeeting(meeting.meeting_key);

      for (const session of sessions) {
        if (session.session_type === "Race" || session.session_type === "Sprint") {
          // Use a fixed reference date for static generation (end of 2024 season)
          const REFERENCE_DATE = "2024-12-31T23:59:59Z";
          const hasOccurred = new Date(session.date_end) < new Date(REFERENCE_DATE);

          events.push({
            round: i + 1,
            meetingKey: meeting.meeting_key,
            sessionKey: session.session_key,
            name: meeting.meeting_name,
            officialName: meeting.meeting_official_name,
            circuit: meeting.circuit_short_name,
            country: meeting.country_name,
            countryCode: meeting.country_code,
            location: meeting.location,
            date: session.date_start,
            year: meeting.year,
            sessionType: session.session_type,
            isSprint: session.session_type === "Sprint",
            hasOccurred,
          });
        }
      }
    }

    return events;
  } catch (error) {
    console.warn(`Failed to fetch race calendar for ${year}:`, error);
    return [];
  }
}

export async function getRace(meetingKey: number, sessionKey?: number, options: { retries?: number } = {}): Promise<RaceSession | null> {
  const meeting = await fetchMeeting(meetingKey);
  if (!meeting) return null;

  const sessions = await fetchSessionsByMeeting(meetingKey);
  const raceSession = sessionKey
    ? sessions.find(s => s.session_key === sessionKey)
    : sessions.find(s => s.session_type === "Race");

  if (!raceSession) return null;

  // Use retries: 0 for static generation to avoid timeouts
  const rateLimitOptions = { allowRateLimit: true, allow404: true, retries: options.retries ?? 0 };

  const results = await fetchSessionResults(raceSession.session_key, rateLimitOptions);
  const grid = await fetchStartingGrid(raceSession.session_key, rateLimitOptions);
  const drivers = await fetchDriversBySession(raceSession.session_key, rateLimitOptions);
  const fastestLapData = await fetchFastestLap(raceSession.session_key, rateLimitOptions);
  const weatherData = await fetchWeather(raceSession.session_key, rateLimitOptions);
  const trackData = await fetchTrackConditions(raceSession.session_key, rateLimitOptions);
  const raceControl = await fetchRaceControl(raceSession.session_key, rateLimitOptions);
  const pitStopsData = await fetchPitStops(raceSession.session_key, undefined, rateLimitOptions);
  const stintsData = await fetchStints(raceSession.session_key, undefined, rateLimitOptions);

  // Build results with enriched data
  const enrichedResults: RaceResult[] = [];

  for (const result of results.sort((a, b) => a.position - b.position)) {
    const driverInfo = drivers.find(d => d.driver_number === result.driver_number);
    const gridPos = grid.find(g => g.driver_number === result.driver_number)?.position || 0;
    const isFastestLap = fastestLapData?.driver_number === result.driver_number;

    const driver = await getDriver(result.driver_number.toString());
    const team = driverInfo?.team_name ? await getTeam(slugify(driverInfo.team_name)) : null;

    // Get pit stops for this driver
    const driverPitStops = pitStopsData.filter(p => p.driver_number === result.driver_number);

    // Get tyre strategy from stints
    const driverStints = stintsData
      .filter(s => s.driver_number === result.driver_number)
      .sort((a, b) => a.stint_number - b.stint_number);

    const tyreStrategy = driverStints.map(s => ({
      compound: s.compound,
      laps: s.lap_end - s.lap_start + 1,
      stint: s.stint_number,
    }));

    enrichedResults.push({
      position: result.position,
      driverId: driver?.id || slugify(`${result.driver_number}`),
      driverNumber: result.driver_number,
      driverName: driverInfo ? `${driverInfo.first_name} ${driverInfo.last_name}` : `Driver ${result.driver_number}`,
      driverCode: driverInfo?.name_acronym || "???",
      teamId: team?.id || (driverInfo?.team_name ? slugify(driverInfo.team_name) : ""),
      teamName: driverInfo?.team_name || "Unknown",
      teamColour: driverInfo?.team_colour || "#666666",
      nationality: driverInfo?.country_code || "XXX",
      laps: result.number_of_laps,
      gap: String(result.gap_to_leader),
      interval: String(result.interval_to_position_ahead),
      status: String(result.status),
      points: result.points,
      grid: gridPos,
      fastestLap: isFastestLap,
      fastestLapTime: isFastestLap ? fastestLapData.lap_duration : undefined,
      fastestLapLap: isFastestLap ? fastestLapData.lap_number : undefined,
      pitStops: driverPitStops.length,
      tyreStrategy,
    });
  }

  // Weather summary
  let weatherSummary = null;
  if (weatherData.length > 0) {
    const latestWeather = weatherData[weatherData.length - 1];
    const latestTrack = trackData[trackData.length - 1];
    weatherSummary = {
      airTemp: latestWeather.air_temperature,
      trackTemp: latestTrack?.track_temperature || latestWeather.track_temperature,
      humidity: latestWeather.humidity,
      condition: latestWeather.rainfall > 0 ? "Wet" : "Dry",
    };
  }

  // Safety cars and red flags from race control
  const safetyCars = raceControl.filter(rc => rc.category === "SafetyCar").length;
  const redFlags = raceControl.filter(rc => rc.flag === "RED").length;

  return {
    meetingKey: meeting.meeting_key,
    sessionKey: raceSession.session_key,
    name: meeting.meeting_name,
    officialName: meeting.meeting_official_name,
    circuit: meeting.circuit_short_name,
    country: meeting.country_name,
    location: meeting.location,
    date: raceSession.date_start,
    year: meeting.year,
    round: 0, // Would need calendar position
    totalLaps: results.length > 0 ? Math.max(...results.map(r => r.number_of_laps)) : 0,
    raceDistance: 0, // Would need circuit length * laps
    results: enrichedResults,
    fastestLap: fastestLapData ? {
      driver: drivers.find(d => d.driver_number === fastestLapData.driver_number)?.broadcast_name || "",
      team: drivers.find(d => d.driver_number === fastestLapData.driver_number)?.team_name || "",
      time: fastestLapData.lap_duration,
      lap: fastestLapData.lap_number,
    } : null,
    polePosition: grid.length > 0 ? {
      driver: drivers.find(d => d.driver_number === grid[0].driver_number)?.broadcast_name || "",
      team: drivers.find(d => d.driver_number === grid[0].driver_number)?.team_name || "",
      time: 0, // Would need qualifying data
    } : null,
    weather: weatherSummary,
    safetyCars,
    redFlags,
  };
}

export async function getRaceResult(driverId: string, meetingKey: number): Promise<RaceResult | null> {
  const race = await getRace(meetingKey);
  if (!race) return null;

  return race.results.find(r => r.driverId === driverId) ?? null;
}

export async function getRaceResultsByDriver(driverId: string, year?: number): Promise<Array<{
  race: RaceSession;
  result: RaceResult;
}>> {
  const races: Array<{ race: RaceSession; result: RaceResult }> = [];

  if (year) {
    const calendar = await getRaceCalendar(year);
    for (const event of calendar) {
      if (event.hasOccurred && event.sessionType === "Race") {
        const race = await getRace(event.meetingKey, event.sessionKey);
        if (race) {
          const result = race.results.find(r => r.driverId === driverId);
          if (result) races.push({ race, result });
        }
      }
    }
  }

  return races;
}

export async function getRaceResultsByTeam(teamId: string, year?: number): Promise<Array<{
  race: RaceSession;
  results: RaceResult[];
}>> {
  const races: Array<{ race: RaceSession; results: RaceResult[] }> = [];

  if (year) {
    const calendar = await getRaceCalendar(year);
    for (const event of calendar) {
      if (event.hasOccurred && event.sessionType === "Race") {
        const race = await getRace(event.meetingKey, event.sessionKey);
        if (race) {
          const results = race.results.filter(r => r.teamId === teamId);
          if (results.length > 0) races.push({ race, results });
        }
      }
    }
  }

  return races;
}

export async function getRaceLaps(sessionKey: number, driverNumber?: number) {
  return fetchLaps(sessionKey, driverNumber);
}

export async function getRacePitStops(sessionKey: number, driverNumber?: number) {
  return fetchPitStops(sessionKey, driverNumber);
}

export async function getRaceStints(sessionKey: number, driverNumber?: number) {
  return fetchStints(sessionKey, driverNumber);
}

export async function getRaceWeather(sessionKey: number) {
  return fetchWeather(sessionKey);
}

export async function getRaceTrackConditions(sessionKey: number) {
  return fetchTrackConditions(sessionKey);
}

export async function getRaceControl(sessionKey: number) {
  return fetchRaceControl(sessionKey);
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
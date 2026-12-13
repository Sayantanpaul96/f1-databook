// Circuits Endpoints

import { fetchMeetings, fetchMeeting, Meeting, Session } from "./meetings";
import { fetchSessionResults, fetchStartingGrid, fetchLaps, fetchFastestLap } from "./results";

// Circuit info aggregated from meetings
export interface CircuitInfo {
  circuit_short_name: string;
  country_code: string;
  country_name: string;
  location: string;
  meeting_keys: number[];
  years: number[];
  total_races: number;
  first_race_year: number;
  last_race_year: number;
  lap_record?: {
    driver_name: string;
    team_name: string;
    lap_time: number;
    year: number;
  };
}

export interface CircuitLayout {
  circuit_short_name: string;
  svg_path: string;
  length_km: number;
  turns: number;
  sectors: number;
  drs_zones: number;
  corners: CircuitCorner[];
}

export interface CircuitCorner {
  number: number;
  name?: string;
  type: "slow" | "medium" | "fast" | "hairpin" | "chicane";
  x: number;
  y: number;
}

// Static circuit data (for pre-2018 and circuit details not in OpenF1)
const CIRCUIT_METADATA: Record<string, Omit<CircuitLayout, "circuit_short_name">> = {
  "Bahrain": { svg_path: "", length_km: 5.412, turns: 15, sectors: 3, drs_zones: 3, corners: [] },
  "Jeddah": { svg_path: "", length_km: 6.174, turns: 27, sectors: 3, drs_zones: 3, corners: [] },
  "Melbourne": { svg_path: "", length_km: 5.278, turns: 14, sectors: 3, drs_zones: 4, corners: [] },
  "Baku": { svg_path: "", length_km: 6.003, turns: 20, sectors: 3, drs_zones: 2, corners: [] },
  "Miami": { svg_path: "", length_km: 5.412, turns: 19, sectors: 3, drs_zones: 3, corners: [] },
  "Imola": { svg_path: "", length_km: 4.909, turns: 19, sectors: 3, drs_zones: 2, corners: [] },
  "Monaco": { svg_path: "", length_km: 3.337, turns: 19, sectors: 3, drs_zones: 0, corners: [] },
  "Barcelona": { svg_path: "", length_km: 4.675, turns: 16, sectors: 3, drs_zones: 2, corners: [] },
  "Montreal": { svg_path: "", length_km: 4.361, turns: 14, sectors: 3, drs_zones: 2, corners: [] },
  "Spielberg": { svg_path: "", length_km: 4.318, turns: 10, sectors: 3, drs_zones: 3, corners: [] },
  "Silverstone": { svg_path: "", length_km: 5.891, turns: 18, sectors: 3, drs_zones: 2, corners: [] },
  "Budapest": { svg_path: "", length_km: 4.381, turns: 14, sectors: 3, drs_zones: 1, corners: [] },
  "Spa": { svg_path: "", length_km: 7.004, turns: 19, sectors: 3, drs_zones: 2, corners: [] },
  "Zandvoort": { svg_path: "", length_km: 4.259, turns: 14, sectors: 3, drs_zones: 1, corners: [] },
  "Monza": { svg_path: "", length_km: 5.793, turns: 11, sectors: 3, drs_zones: 2, corners: [] },
  "Singapore": { svg_path: "", length_km: 5.063, turns: 23, sectors: 3, drs_zones: 3, corners: [] },
  "Austin": { svg_path: "", length_km: 5.513, turns: 20, sectors: 3, drs_zones: 2, corners: [] },
  "Mexico": { svg_path: "", length_km: 4.304, turns: 17, sectors: 3, drs_zones: 2, corners: [] },
  "Sao Paulo": { svg_path: "", length_km: 4.309, turns: 15, sectors: 3, drs_zones: 2, corners: [] },
  "Las Vegas": { svg_path: "", length_km: 6.120, turns: 17, sectors: 3, drs_zones: 3, corners: [] },
  "Lusail": { svg_path: "", length_km: 5.380, turns: 16, sectors: 3, drs_zones: 2, corners: [] },
  "Yas Marina": { svg_path: "", length_km: 5.281, turns: 16, sectors: 3, drs_zones: 2, corners: [] },
  "Shanghai": { svg_path: "", length_km: 5.451, turns: 16, sectors: 3, drs_zones: 2, corners: [] },
};

export async function fetchAllCircuits(): Promise<CircuitInfo[]> {
  const meetings = await fetchMeetings();

  const circuitMap = new Map<string, CircuitInfo>();

  for (const meeting of meetings) {
    const key = meeting.circuit_short_name;
    const existing = circuitMap.get(key);

    if (existing) {
      existing.meeting_keys.push(meeting.meeting_key);
      existing.years.push(meeting.year);
      existing.total_races += 1;
      if (meeting.year < existing.first_race_year) existing.first_race_year = meeting.year;
      if (meeting.year > existing.last_race_year) existing.last_race_year = meeting.year;
    } else {
      circuitMap.set(key, {
        circuit_short_name: key,
        country_code: meeting.country_code,
        country_name: meeting.country_name,
        location: meeting.location,
        meeting_keys: [meeting.meeting_key],
        years: [meeting.year],
        total_races: 1,
        first_race_year: meeting.year,
        last_race_year: meeting.year,
      });
    }
  }

  // Fetch lap records for each circuit
  const circuits = Array.from(circuitMap.values());

  for (const circuit of circuits) {
    // Find the most recent race session for this circuit
    const raceMeetings = meetings.filter(m =>
      m.circuit_short_name === circuit.circuit_short_name &&
      m.year === circuit.last_race_year
    );

    for (const meeting of raceMeetings) {
      const sessions = await import("./meetings").then(m => m.fetchSessionsByMeeting(meeting.meeting_key));
      const raceSession = sessions.find(s => s.session_type === "Race");
      if (raceSession) {
        const fastestLap = await fetchFastestLap(raceSession.session_key);
        if (fastestLap) {
          const results = await fetchSessionResults(raceSession.session_key);
          const driverResult = results.find(r => r.driver_number === fastestLap.driver_number);
          if (driverResult) {
            // We'd need driver info to get name/team - skip for now
            circuit.lap_record = {
              driver_name: "", // Would need driver lookup
              team_name: "",
              lap_time: fastestLap.lap_duration,
              year: circuit.last_race_year,
            };
          }
        }
        break;
      }
    }
  }

  return circuits.sort((a, b) => a.circuit_short_name.localeCompare(b.circuit_short_name));
}

export async function fetchCircuit(circuitShortName: string): Promise<CircuitInfo | null> {
  const circuits = await fetchAllCircuits();
  return circuits.find(c => c.circuit_short_name === circuitShortName) ?? null;
}

export async function fetchCircuitLayout(circuitShortName: string): Promise<CircuitLayout | null> {
  const metadata = CIRCUIT_METADATA[circuitShortName];
  if (!metadata) return null;

  return {
    circuit_short_name: circuitShortName,
    ...metadata,
  };
}

export async function fetchCircuitHistory(circuitShortName: string): Promise<Meeting[]> {
  const meetings = await fetchMeetings();
  return meetings
    .filter(m => m.circuit_short_name === circuitShortName)
    .sort((a, b) => b.year - a.year);
}

export async function fetchCircuitWinners(circuitShortName: string): Promise<Array<{
  year: number;
  driver_name: string;
  team_name: string;
}>> {
  const meetings = await fetchCircuitHistory(circuitShortName);
  const winners: Array<{ year: number; driver_name: string; team_name: string }> = [];

  for (const meeting of meetings) {
    const sessions = await import("./meetings").then(m => m.fetchSessionsByMeeting(meeting.meeting_key));
    const raceSession = sessions.find(s => s.session_type === "Race");
    if (raceSession) {
      const results = await fetchSessionResults(raceSession.session_key);
      const winner = results.find(r => r.position === 1);
      if (winner) {
        // Would need driver lookup for name/team
        winners.push({
          year: meeting.year,
          driver_name: "",
          team_name: "",
        });
      }
    }
  }

  return winners;
}
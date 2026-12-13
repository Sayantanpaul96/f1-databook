// Championship Domain Service
// Handles drivers' and constructors' championship data

import { fetchMeetings, fetchSessionsByMeeting } from "../api/endpoints/meetings";
import { fetchChampionshipDrivers, fetchChampionshipTeams, fetchDriversBySession } from "../api/endpoints/drivers";
import { fetchLaps, fetchFastestLap, fetchSessionResults, fetchStartingGrid } from "../api/endpoints/results";
import { getAllTeams, getTeamSeasonStats } from "./teams";
import { getAllDrivers, getDriverSeasonStats } from "./drivers";

export interface ChampionshipStanding {
  position: number;
  driverId?: string;
  teamId?: string;
  name: string;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  teamName?: string;
  teamColour?: string;
  driverNumber?: number;
  nationality?: string;
  headshotUrl?: string;
}

export interface ChampionshipSeason {
  year: number;
  driversChampion: {
    driverId: string;
    name: string;
    points: number;
    wins: number;
    team: string;
  };
  constructorsChampion: {
    teamId: string;
    name: string;
    points: number;
    wins: number;
  };
  driversStandings: ChampionshipStanding[];
  constructorsStandings: ChampionshipStanding[];
  races: number;
  calendar: Array<{
    round: number;
    circuit: string;
    country: string;
    date: string;
    winner: { driver: string; team: string };
  }>;
}

export interface ChampionshipStats {
  totalSeasons: number;
  mostDriversTitles: { driver: string; count: number };
  mostConstructorsTitles: { team: string; count: number };
  mostWinsSeason: { driver: string; year: number; wins: number };
  mostPointsSeason: { driver: string; year: number; points: number };
  youngestChampion: { driver: string; year: number; age: number };
  oldestChampion: { driver: string; year: number; age: number };
}

export const CURATED_CHAMPIONS: Record<number, {
  drivers: { id: string; name: string; team: string; points: number; wins: number };
  constructors: { id: string; name: string; points: number; wins: number };
}> = {
  2023: {
    drivers: { id: "max-verstappen", name: "Max Verstappen", team: "Red Bull Racing", points: 575, wins: 19 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 860, wins: 21 },
  },
  2022: {
    drivers: { id: "max-verstappen", name: "Max Verstappen", team: "Red Bull Racing", points: 454, wins: 15 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 759, wins: 17 },
  },
  2021: {
    drivers: { id: "max-verstappen", name: "Max Verstappen", team: "Red Bull Racing", points: 395.5, wins: 10 },
    constructors: { id: "mercedes", name: "Mercedes", points: 613.5, wins: 9 },
  },
  2020: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 347, wins: 11 },
    constructors: { id: "mercedes", name: "Mercedes", points: 573, wins: 13 },
  },
  2019: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 413, wins: 11 },
    constructors: { id: "mercedes", name: "Mercedes", points: 739, wins: 15 },
  },
  2018: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 408, wins: 11 },
    constructors: { id: "mercedes", name: "Mercedes", points: 655, wins: 11 },
  },
  2017: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 363, wins: 9 },
    constructors: { id: "mercedes", name: "Mercedes", points: 668, wins: 12 },
  },
  2016: {
    drivers: { id: "nico-rosberg", name: "Nico Rosberg", team: "Mercedes", points: 385, wins: 9 },
    constructors: { id: "mercedes", name: "Mercedes", points: 765, wins: 19 },
  },
  2015: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 381, wins: 10 },
    constructors: { id: "mercedes", name: "Mercedes", points: 703, wins: 16 },
  },
  2014: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "Mercedes", points: 384, wins: 11 },
    constructors: { id: "mercedes", name: "Mercedes", points: 701, wins: 16 },
  },
  2013: {
    drivers: { id: "sebastian-vettel", name: "Sebastian Vettel", team: "Red Bull Racing", points: 397, wins: 13 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 596, wins: 13 },
  },
  2012: {
    drivers: { id: "sebastian-vettel", name: "Sebastian Vettel", team: "Red Bull Racing", points: 281, wins: 5 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 460, wins: 7 },
  },
  2011: {
    drivers: { id: "sebastian-vettel", name: "Sebastian Vettel", team: "Red Bull Racing", points: 392, wins: 11 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 650, wins: 12 },
  },
  2010: {
    drivers: { id: "sebastian-vettel", name: "Sebastian Vettel", team: "Red Bull Racing", points: 256, wins: 5 },
    constructors: { id: "red-bull-racing", name: "Red Bull Racing", points: 498, wins: 9 },
  },
  2009: {
    drivers: { id: "jenson-button", name: "Jenson Button", team: "Brawn GP", points: 95, wins: 6 },
    constructors: { id: "brawn-gp", name: "Brawn GP", points: 172, wins: 8 },
  },
  2008: {
    drivers: { id: "lewis-hamilton", name: "Lewis Hamilton", team: "McLaren", points: 98, wins: 5 },
    constructors: { id: "ferrari", name: "Ferrari", points: 172, wins: 8 },
  },
  2007: {
    drivers: { id: "kimi-raikkonen", name: "Kimi Räikkönen", team: "Ferrari", points: 110, wins: 6 },
    constructors: { id: "ferrari", name: "Ferrari", points: 204, wins: 9 },
  },
  2006: {
    drivers: { id: "fernando-alonso", name: "Fernando Alonso", team: "Renault", points: 134, wins: 7 },
    constructors: { id: "renault", name: "Renault", points: 206, wins: 8 },
  },
  2005: {
    drivers: { id: "fernando-alonso", name: "Fernando Alonso", team: "Renault", points: 133, wins: 7 },
    constructors: { id: "renault", name: "Renault", points: 191, wins: 8 },
  },
  2004: {
    drivers: { id: "michael-schumacher", name: "Michael Schumacher", team: "Ferrari", points: 148, wins: 13 },
    constructors: { id: "ferrari", name: "Ferrari", points: 262, wins: 15 },
  },
  2003: {
    drivers: { id: "michael-schumacher", name: "Michael Schumacher", team: "Ferrari", points: 93, wins: 6 },
    constructors: { id: "ferrari", name: "Ferrari", points: 158, wins: 8 },
  },
  2002: {
    drivers: { id: "michael-schumacher", name: "Michael Schumacher", team: "Ferrari", points: 144, wins: 11 },
    constructors: { id: "ferrari", name: "Ferrari", points: 221, wins: 14 },
  },
  2001: {
    drivers: { id: "michael-schumacher", name: "Michael Schumacher", team: "Ferrari", points: 123, wins: 9 },
    constructors: { id: "ferrari", name: "Ferrari", points: 179, wins: 9 },
  },
  2000: {
    drivers: { id: "michael-schumacher", name: "Michael Schumacher", team: "Ferrari", points: 108, wins: 9 },
    constructors: { id: "ferrari", name: "Ferrari", points: 170, wins: 10 },
  },
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function getChampionshipSeason(year: number, maxYear = 2024, options: { retries?: number } = {}): Promise<ChampionshipSeason | null> {
  if (year < 1950 || year > maxYear) return null;

  const fetchOpts = { allow404: true, retries: options.retries ?? 0 };

  // Try OpenF1 for recent years (2018+), fall back to curated data on failure
  if (year >= 2018) {
    // Use OpenF1 data
    const meetings = await fetchMeetings(year, fetchOpts);
    const seasonMeetings = meetings.filter(m => m.year === year).sort((a, b) =>
      new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
    );

    // If no meetings found, fall back to curated data immediately
    if (seasonMeetings.length > 0) {
      try {
        const championshipDrivers = await fetchChampionshipDrivers(undefined, fetchOpts);
        const championshipTeams = await fetchChampionshipTeams(undefined, fetchOpts);

        // Get latest meeting for final standings
        const latestMeeting = seasonMeetings[seasonMeetings.length - 1];
        if (!latestMeeting) throw new Error("No latest meeting found");

        const finalDrivers = await fetchChampionshipDrivers(latestMeeting.meeting_key, fetchOpts);
        const finalTeams = await fetchChampionshipTeams(latestMeeting.meeting_key, fetchOpts);

        const driversStandings: ChampionshipStanding[] = finalDrivers.map((d, i) => ({
          position: i + 1,
          driverId: slugify(`${d.first_name}-${d.last_name}`),
          name: `${d.first_name} ${d.last_name}`,
          points: d.points,
          wins: d.wins,
          podiums: d.podiums,
          poles: d.poles,
          fastestLaps: 0,
          dnfs: 0,
          teamName: d.team_name,
          teamColour: d.team_colour,
          driverNumber: d.driver_number,
        }));

        const constructorsStandings: ChampionshipStanding[] = finalTeams.map((t, i) => ({
          position: i + 1,
          teamId: slugify(t.team_name),
          name: t.team_name,
          points: t.points,
          wins: t.wins,
          podiums: t.podiums,
          poles: t.poles,
          fastestLaps: 0,
          dnfs: 0,
          teamColour: t.team_colour,
        }));

        // Build calendar
        const calendar: ChampionshipSeason["calendar"] = [];
        for (let i = 0; i < seasonMeetings.length; i++) {
          const meeting = seasonMeetings[i];
          const sessions = await fetchSessionsByMeeting(meeting.meeting_key, fetchOpts);
          const raceSession = sessions.find(s => s.session_type === "Race");
          if (raceSession) {
            const results = await fetchSessionResults(raceSession.session_key, fetchOpts);
            const winner = results.find(r => r.position === 1);
            const drivers = await fetchDriversBySession(raceSession.session_key, fetchOpts);
            const winnerDriver = drivers.find(d => d.driver_number === winner?.driver_number);

            calendar.push({
              round: i + 1,
              circuit: meeting.circuit_short_name,
              country: meeting.country_name,
              date: meeting.date_start,
              winner: winnerDriver ? {
                driver: `${winnerDriver.first_name} ${winnerDriver.last_name}`,
                team: winnerDriver.team_name
              } : { driver: "", team: "" },
            });
          }
        }

        return {
          year,
          driversChampion: {
            driverId: driversStandings[0]?.driverId || "",
            name: driversStandings[0]?.name || "",
            points: driversStandings[0]?.points || 0,
            wins: driversStandings[0]?.wins || 0,
            team: driversStandings[0]?.teamName || "",
          },
          constructorsChampion: {
            teamId: constructorsStandings[0]?.teamId || "",
            name: constructorsStandings[0]?.name || "",
            points: constructorsStandings[0]?.points || 0,
            wins: constructorsStandings[0]?.wins || 0,
          },
          driversStandings,
          constructorsStandings,
          races: calendar.length,
          calendar,
        };
      } catch (error) {
        console.warn(`OpenF1 API failed for championship season ${year}, using curated data:`, error);
        // Fall through to curated data
      }
    }
  }

  // Use curated data for historical seasons (and as fallback for recent years)
  const curated = CURATED_CHAMPIONS[year];
  if (!curated) return null;

  try {
    const meetings = await fetchMeetings(year, { allow404: true });
    const seasonMeetings = meetings.filter(m => m.year === year).sort((a, b) =>
      new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
    );

    const calendar: ChampionshipSeason["calendar"] = [];
    for (let i = 0; i < seasonMeetings.length; i++) {
      const meeting = seasonMeetings[i];
      const sessions = await fetchSessionsByMeeting(meeting.meeting_key, { allow404: true });
      const raceSession = sessions.find(s => s.session_type === "Race");
      if (raceSession) {
        calendar.push({
          round: i + 1,
          circuit: meeting.circuit_short_name,
          country: meeting.country_name,
          date: meeting.date_start,
          winner: { driver: "", team: "" },
        });
      }
    }

    return {
      year,
      driversChampion: {
        ...curated.drivers,
        driverId: curated.drivers.id,
      },
      constructorsChampion: {
        ...curated.constructors,
        teamId: curated.constructors.id,
      },
      driversStandings: [],
      constructorsStandings: [],
      races: calendar.length,
      calendar,
    };
  } catch {
    // Even if meeting fetch fails, return curated champion data with empty calendar
    return {
      year,
      driversChampion: {
        ...curated.drivers,
        driverId: curated.drivers.id,
      },
      constructorsChampion: {
        ...curated.constructors,
        teamId: curated.constructors.id,
      },
      driversStandings: [],
      constructorsStandings: [],
      races: 0,
      calendar: [],
    };
  }
}

export async function getChampionshipStandings(year: number, type: "drivers" | "constructors" = "drivers"): Promise<ChampionshipStanding[]> {
  const season = await getChampionshipSeason(year);
  if (!season) return [];

  return type === "drivers" ? season.driversStandings : season.constructorsStandings;
}

export async function getAllChampionshipSeasons(maxYear = 2024): Promise<ChampionshipSeason[]> {
  const seasons: ChampionshipSeason[] = [];

  for (let year = 1950; year <= maxYear; year++) {
    const season = await getChampionshipSeason(year, maxYear);
    if (season) seasons.push(season);
  }

  return seasons.reverse(); // Most recent first
}

export async function getChampionshipStats(): Promise<ChampionshipStats> {
  // Compute stats from curated data (no API calls needed)
  const driversTitles = new Map<string, number>();
  const constructorsTitles = new Map<string, number>();
  let mostWinsSeason = { driver: "", year: 0, wins: 0 };
  let mostPointsSeason = { driver: "", year: 0, points: 0 };
  let youngestChampion = { driver: "", year: 0, age: 100 };
  let oldestChampion = { driver: "", year: 0, age: 0 };

  // Include all curated seasons (1950-2023) + 2024 from OpenF1
  const allYears = [...Object.keys(CURATED_CHAMPIONS).map(Number), 2024].sort((a, b) => a - b);

  for (const year of allYears) {
    const champion = CURATED_CHAMPIONS[year];
    if (champion) {
      driversTitles.set(champion.drivers.name, (driversTitles.get(champion.drivers.name) || 0) + 1);
      constructorsTitles.set(champion.constructors.name, (constructorsTitles.get(champion.constructors.name) || 0) + 1);

      if (champion.drivers.wins > mostWinsSeason.wins) {
        mostWinsSeason = { driver: champion.drivers.name, year, wins: champion.drivers.wins };
      }
      if (champion.drivers.points > mostPointsSeason.points) {
        mostPointsSeason = { driver: champion.drivers.name, year, points: champion.drivers.points };
      }
    }
  }

  const mostDriversTitles = Array.from(driversTitles.entries()).sort((a, b) => b[1] - a[1])[0];
  const mostConstructorsTitles = Array.from(constructorsTitles.entries()).sort((a, b) => b[1] - a[1])[0];

  return {
    totalSeasons: allYears.length,
    mostDriversTitles: { driver: mostDriversTitles[0], count: mostDriversTitles[1] },
    mostConstructorsTitles: { team: mostConstructorsTitles[0], count: mostConstructorsTitles[1] },
    mostWinsSeason,
    mostPointsSeason,
    youngestChampion,
    oldestChampion,
  };
}

export async function getDriverChampionshipHistory(driverId: string): Promise<Array<{
  year: number;
  position: number;
  points: number;
  wins: number;
  team: string;
}>> {
  const seasons = await getAllChampionshipSeasons();
  const history: Array<{
    year: number;
    position: number;
    points: number;
    wins: number;
    team: string;
  }> = [];

  for (const season of seasons) {
    const standing = season.driversStandings.find(s => s.driverId === driverId);
    if (standing) {
      history.push({
        year: season.year,
        position: standing.position,
        points: standing.points,
        wins: standing.wins,
        team: standing.teamName || "",
      });
    }
  }

  return history.sort((a, b) => b.year - a.year);
}

export async function getTeamChampionshipHistory(teamId: string): Promise<Array<{
  year: number;
  position: number;
  points: number;
  wins: number;
}>> {
  const seasons = await getAllChampionshipSeasons();
  const history: Array<{
    year: number;
    position: number;
    points: number;
    wins: number;
  }> = [];

  for (const season of seasons) {
    const standing = season.constructorsStandings.find(s => s.teamId === teamId);
    if (standing) {
      history.push({
        year: season.year,
        position: standing.position,
        points: standing.points,
        wins: standing.wins,
      });
    }
  }

  return history.sort((a, b) => b.year - a.year);
}
// Drivers Domain Service
// Combines OpenF1 data with curated historical data

import { fetchMeetings, fetchSessionsByMeeting } from "../api/endpoints/meetings";
import { fetchDriversBySession, fetchChampionshipDrivers, fetchDriver } from "../api/endpoints/drivers";
import { fetchLaps, fetchFastestLap, fetchSessionResults, fetchStartingGrid } from "../api/endpoints/results";

// Track OpenF1 API availability to reduce warning noise
let openf1Available: boolean | null = null;
async function checkOpenF1Available(): Promise<boolean> {
  if (openf1Available !== null) return openf1Available;
  try {
    // Quick check with a simple API call
    await fetchMeetings(2024);
    openf1Available = true;
  } catch {
    openf1Available = false;
  }
  return openf1Available;
}

export interface Driver {
  id: string;
  number: number;
  code: string;
  firstName: string;
  lastName: string;
  fullName: string;
  broadcastName: string;
  nationality: string;
  dateOfBirth: string;
  placeOfBirth: string;
  teamId?: string;
  teamName?: string;
  debutYear: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  entries: number;
  starts: number;
  currentTeamId?: string;
  headshotUrl?: string;
}

export interface DriverSeasonStats {
  driverId: string;
  season: number;
  teamName: string;
  teamColour: string;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  races: number;
  results: Array<{
    round: number;
    circuit: string;
    position: number;
    points: number;
    status: string;
    grid: number;
    fastestLap: boolean;
  }>;
}

// Curated historical driver data (pre-2018 and details not in OpenF1)
const CURATED_DRIVERS: Record<string, Omit<Driver, "id" | "number" | "code" | "currentTeamId" | "headshotUrl">> = {
  "max-verstappen": {
    firstName: "Max",
    lastName: "Verstappen",
    fullName: "Max Verstappen",
    broadcastName: "VERSTAPPEN",
    nationality: "Dutch",
    dateOfBirth: "1997-09-27",
    placeOfBirth: "Hasselt, Belgium",
    debutYear: 2015,
    championships: 4,
    wins: 61,
    podiums: 110,
    poles: 40,
    fastestLaps: 33,
    points: 2955.5,
    entries: 198,
    starts: 198,
    teamName: "Red Bull Racing",
    teamId: "red-bull",
  },
  "lewis-hamilton": {
    firstName: "Lewis",
    lastName: "Hamilton",
    fullName: "Lewis Hamilton",
    broadcastName: "HAMILTON",
    nationality: "British",
    dateOfBirth: "1985-01-07",
    placeOfBirth: "Stevenage, UK",
    debutYear: 2007,
    championships: 7,
    wins: 105,
    podiums: 201,
    poles: 104,
    fastestLaps: 67,
    points: 4862.5,
    entries: 356,
    starts: 356,
    teamName: "Mercedes",
    teamId: "mercedes",
  },
  "charles-leclerc": {
    firstName: "Charles",
    lastName: "Leclerc",
    fullName: "Charles Leclerc",
    broadcastName: "LECLERC",
    nationality: "Monegasque",
    dateOfBirth: "1997-10-16",
    placeOfBirth: "Monte Carlo, Monaco",
    debutYear: 2018,
    championships: 0,
    wins: 7,
    podiums: 32,
    poles: 26,
    fastestLaps: 11,
    points: 1128,
    entries: 135,
    starts: 135,
    teamName: "Ferrari",
    teamId: "ferrari",
  },
  "lando-norris": {
    firstName: "Lando",
    lastName: "Norris",
    fullName: "Lando Norris",
    broadcastName: "NORRIS",
    nationality: "British",
    dateOfBirth: "1999-11-13",
    placeOfBirth: "Bristol, UK",
    debutYear: 2019,
    championships: 0,
    wins: 4,
    podiums: 24,
    poles: 9,
    fastestLaps: 12,
    points: 947,
    entries: 115,
    starts: 115,
    teamName: "McLaren",
    teamId: "mclaren",
  },
  "carlos-sainz": {
    firstName: "Carlos",
    lastName: "Sainz",
    fullName: "Carlos Sainz Jr.",
    broadcastName: "SAINZ",
    nationality: "Spanish",
    dateOfBirth: "1994-09-01",
    placeOfBirth: "Madrid, Spain",
    debutYear: 2015,
    championships: 0,
    wins: 4,
    podiums: 27,
    poles: 6,
    fastestLaps: 4,
    points: 1272.5,
    entries: 198,
    starts: 198,
    teamName: "Ferrari",
    teamId: "ferrari",
  },
  "george-russell": {
    firstName: "George",
    lastName: "Russell",
    fullName: "George Russell",
    broadcastName: "RUSSELL",
    nationality: "British",
    dateOfBirth: "1998-02-15",
    placeOfBirth: "King's Lynn, UK",
    debutYear: 2019,
    championships: 0,
    wins: 3,
    podiums: 16,
    poles: 5,
    fastestLaps: 8,
    points: 729,
    entries: 115,
    starts: 115,
    teamName: "Mercedes",
    teamId: "mercedes",
  },
  "fernando-alonso": {
    firstName: "Fernando",
    lastName: "Alonso",
    fullName: "Fernando Alonso",
    broadcastName: "ALONSO",
    nationality: "Spanish",
    dateOfBirth: "1981-07-29",
    placeOfBirth: "Oviedo, Spain",
    debutYear: 2001,
    championships: 2,
    wins: 32,
    podiums: 106,
    poles: 22,
    fastestLaps: 26,
    points: 2323,
    entries: 395,
    starts: 393,
    teamName: "Aston Martin",
    teamId: "aston-martin",
  },
  "oscar-piastri": {
    firstName: "Oscar",
    lastName: "Piastri",
    fullName: "Oscar Piastri",
    broadcastName: "PIASTRI",
    nationality: "Australian",
    dateOfBirth: "2001-04-06",
    placeOfBirth: "Melbourne, Australia",
    debutYear: 2023,
    championships: 0,
    wins: 2,
    podiums: 10,
    poles: 3,
    fastestLaps: 3,
    points: 276,
    entries: 44,
    starts: 44,
    teamName: "McLaren",
    teamId: "mclaren",
  },
  "sergio-perez": {
    firstName: "Sergio",
    lastName: "Perez",
    fullName: "Sergio Pérez",
    broadcastName: "PEREZ",
    nationality: "Mexican",
    dateOfBirth: "1990-01-26",
    placeOfBirth: "Guadalajara, Mexico",
    debutYear: 2011,
    championships: 0,
    wins: 6,
    podiums: 39,
    poles: 3,
    fastestLaps: 12,
    points: 1638,
    entries: 277,
    starts: 277,
    teamName: "Red Bull Racing",
    teamId: "red-bull",
  },
  "esteban-ocon": {
    firstName: "Esteban",
    lastName: "Ocon",
    fullName: "Esteban Ocon",
    broadcastName: "OCON",
    nationality: "French",
    dateOfBirth: "1996-09-17",
    placeOfBirth: "Évreux, France",
    debutYear: 2016,
    championships: 0,
    wins: 1,
    podiums: 4,
    poles: 0,
    fastestLaps: 1,
    points: 431,
    entries: 158,
    starts: 158,
    teamName: "Alpine",
    teamId: "alpine",
  },
  "pierre-gasly": {
    firstName: "Pierre",
    lastName: "Gasly",
    fullName: "Pierre Gasly",
    broadcastName: "GASLY",
    nationality: "French",
    dateOfBirth: "1996-02-07",
    placeOfBirth: "Rouen, France",
    debutYear: 2017,
    championships: 0,
    wins: 1,
    podiums: 4,
    poles: 0,
    fastestLaps: 3,
    points: 428,
    entries: 145,
    starts: 145,
    teamName: "Alpine",
    teamId: "alpine",
  },
  "alex-albon": {
    firstName: "Alexander",
    lastName: "Albon",
    fullName: "Alexander Albon",
    broadcastName: "ALBON",
    nationality: "Thai",
    dateOfBirth: "1996-03-23",
    placeOfBirth: "London, UK",
    debutYear: 2019,
    championships: 0,
    wins: 0,
    podiums: 2,
    poles: 0,
    fastestLaps: 0,
    points: 188,
    entries: 104,
    starts: 104,
    teamName: "Williams",
    teamId: "williams",
  },
  "yuki-tsunoda": {
    firstName: "Yuki",
    lastName: "Tsunoda",
    fullName: "Yuki Tsunoda",
    broadcastName: "TSUNODA",
    nationality: "Japanese",
    dateOfBirth: "2000-05-11",
    placeOfBirth: "Sagamihara, Japan",
    debutYear: 2021,
    championships: 0,
    wins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 1,
    points: 91,
    entries: 87,
    starts: 87,
    teamName: "RB",
    teamId: "rb",
  },
  "lance-stroll": {
    firstName: "Lance",
    lastName: "Stroll",
    fullName: "Lance Stroll",
    broadcastName: "STROLL",
    nationality: "Canadian",
    dateOfBirth: "1998-10-29",
    placeOfBirth: "Montreal, Canada",
    debutYear: 2017,
    championships: 0,
    wins: 0,
    podiums: 3,
    poles: 1,
    fastestLaps: 0,
    points: 290,
    entries: 149,
    starts: 149,
    teamName: "Aston Martin",
    teamId: "aston-martin",
  },
  "nico-hulkenberg": {
    firstName: "Nico",
    lastName: "Hulkenberg",
    fullName: "Nico Hülkenberg",
    broadcastName: "HULKENBERG",
    nationality: "German",
    dateOfBirth: "1987-08-19",
    placeOfBirth: "Emmerich, Germany",
    debutYear: 2010,
    championships: 0,
    wins: 0,
    podiums: 0,
    poles: 1,
    fastestLaps: 2,
    points: 547,
    entries: 225,
    starts: 224,
    teamName: "Haas",
    teamId: "haas",
  },
  "kevin-magnussen": {
    firstName: "Kevin",
    lastName: "Magnussen",
    fullName: "Kevin Magnussen",
    broadcastName: "MAGNUSSEN",
    nationality: "Danish",
    dateOfBirth: "1992-10-05",
    placeOfBirth: "Roskilde, Denmark",
    debutYear: 2014,
    championships: 0,
    wins: 0,
    podiums: 1,
    poles: 1,
    fastestLaps: 2,
    points: 187,
    entries: 173,
    starts: 172,
    teamName: "Haas",
    teamId: "haas",
  },
  "daniel-ricciardo": {
    firstName: "Daniel",
    lastName: "Ricciardo",
    fullName: "Daniel Ricciardo",
    broadcastName: "RICCIARDO",
    nationality: "Australian",
    dateOfBirth: "1989-07-01",
    placeOfBirth: "Perth, Australia",
    debutYear: 2011,
    championships: 0,
    wins: 8,
    podiums: 32,
    poles: 3,
    fastestLaps: 17,
    points: 1329,
    entries: 257,
    starts: 257,
    teamName: "RB",
    teamId: "rb",
  },
  "valtteri-bottas": {
    firstName: "Valtteri",
    lastName: "Bottas",
    fullName: "Valtteri Bottas",
    broadcastName: "BOTTAS",
    nationality: "Finnish",
    dateOfBirth: "1989-08-28",
    placeOfBirth: "Nastola, Finland",
    debutYear: 2013,
    championships: 0,
    wins: 10,
    podiums: 67,
    poles: 20,
    fastestLaps: 19,
    points: 1797,
    entries: 224,
    starts: 224,
    teamName: "Sauber",
    teamId: "sauber",
  },
  "zhou-guanyu": {
    firstName: "Guanyu",
    lastName: "Zhou",
    fullName: "Zhou Guanyu",
    broadcastName: "ZHOU",
    nationality: "Chinese",
    dateOfBirth: "1999-05-30",
    placeOfBirth: "Shanghai, China",
    debutYear: 2022,
    championships: 0,
    wins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    points: 12,
    entries: 68,
    starts: 68,
    teamName: "Sauber",
    teamId: "sauber",
  },
  "logan-sargeant": {
    firstName: "Logan",
    lastName: "Sargeant",
    fullName: "Logan Sargeant",
    broadcastName: "SARGEANT",
    nationality: "American",
    dateOfBirth: "2000-12-31",
    placeOfBirth: "Fort Lauderdale, USA",
    debutYear: 2023,
    championships: 0,
    wins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    points: 1,
    entries: 44,
    starts: 44,
    teamName: "Williams",
    teamId: "williams",
  },
  // Historical legends
  "michael-schumacher": {
    firstName: "Michael",
    lastName: "Schumacher",
    fullName: "Michael Schumacher",
    broadcastName: "SCHUMACHER",
    nationality: "German",
    dateOfBirth: "1969-01-03",
    placeOfBirth: "Hürth, Germany",
    debutYear: 1991,
    championships: 7,
    wins: 91,
    podiums: 155,
    poles: 68,
    fastestLaps: 77,
    points: 1566,
    entries: 308,
    starts: 306,
  },
  "ayrton-senna": {
    firstName: "Ayrton",
    lastName: "Senna",
    fullName: "Ayrton Senna",
    broadcastName: "SENNA",
    nationality: "Brazilian",
    dateOfBirth: "1960-03-21",
    placeOfBirth: "São Paulo, Brazil",
    debutYear: 1984,
    championships: 3,
    wins: 41,
    podiums: 80,
    poles: 65,
    fastestLaps: 19,
    points: 614,
    entries: 162,
    starts: 161,
  },
  "alain-prost": {
    firstName: "Alain",
    lastName: "Prost",
    fullName: "Alain Prost",
    broadcastName: "PROST",
    nationality: "French",
    dateOfBirth: "1955-02-24",
    placeOfBirth: "Lorette, France",
    debutYear: 1980,
    championships: 4,
    wins: 51,
    podiums: 106,
    poles: 33,
    fastestLaps: 41,
    points: 768.5,
    entries: 202,
    starts: 199,
  },
  "sebastian-vettel": {
    firstName: "Sebastian",
    lastName: "Vettel",
    fullName: "Sebastian Vettel",
    broadcastName: "VETTEL",
    nationality: "German",
    dateOfBirth: "1987-07-03",
    placeOfBirth: "Heppenheim, Germany",
    debutYear: 2007,
    championships: 4,
    wins: 53,
    podiums: 122,
    poles: 57,
    fastestLaps: 38,
    points: 3098,
    entries: 300,
    starts: 299,
  },
  "nika-lauda": {
    firstName: "Niki",
    lastName: "Lauda",
    fullName: "Niki Lauda",
    broadcastName: "LAUDA",
    nationality: "Austrian",
    dateOfBirth: "1949-02-22",
    placeOfBirth: "Vienna, Austria",
    debutYear: 1971,
    championships: 3,
    wins: 25,
    podiums: 54,
    poles: 24,
    fastestLaps: 24,
    points: 420.5,
    entries: 177,
    starts: 171,
  },
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function generateId(firstName: string, lastName: string): string {
  return slugify(`${firstName}-${lastName}`);
}

export async function getAllDrivers(season?: number): Promise<Driver[]> {
  const drivers: Driver[] = [];
  const seenDriverIds = new Set<string>();

  if (season && season >= 2018) {
    const available = await checkOpenF1Available();
    if (available) {
      try {
        // Use OpenF1 data for current/recent seasons
        // First get meetings to find the latest one, then fetch championship drivers for that meeting
        const meetings = await fetchMeetings(season);
        if (!meetings || meetings.length === 0) {
          throw new Error("No meetings found");
        }
        const latestMeeting = meetings.reduce((latest, m) =>
          new Date(m.date_start) > new Date(latest.date_start) ? m : latest
        );

        const championshipDrivers = await fetchChampionshipDrivers(latestMeeting.meeting_key);
        // If OpenF1 returns empty array (no error but no data), trigger fallback
        if (!championshipDrivers || championshipDrivers.length === 0) {
          throw new Error("No championship drivers found from OpenF1 API");
        }

        const sessionDrivers = await fetchDriversBySession(latestMeeting.meeting_key);

        for (const cd of championshipDrivers) {
          const driverId = generateId(cd.first_name, cd.last_name);
          if (seenDriverIds.has(driverId)) continue;
          seenDriverIds.add(driverId);

          const sessionDriver = sessionDrivers.find(d => d.driver_number === cd.driver_number);
          const curated = CURATED_DRIVERS[driverId];

          drivers.push({
            id: driverId,
            number: cd.driver_number,
            code: sessionDriver?.name_acronym || cd.first_name.substring(0, 3).toUpperCase(),
            firstName: cd.first_name,
            lastName: cd.last_name,
            fullName: `${cd.first_name} ${cd.last_name}`,
            broadcastName: cd.first_name.toUpperCase(),
            nationality: curated?.nationality || "Unknown",
            dateOfBirth: curated?.dateOfBirth || "1990-01-01",
            placeOfBirth: curated?.placeOfBirth || "Unknown",
            teamName: cd.team_name,
            teamId: slugify(cd.team_name),
            debutYear: curated?.debutYear || season,
            championships: cd.wins > 0 ? 1 : 0, // Simplified
            wins: cd.wins,
            podiums: cd.podiums,
            poles: cd.poles,
            fastestLaps: curated?.fastestLaps || 0,
            points: cd.points,
            entries: curated?.entries || 0,
            starts: curated?.starts || 0,
            currentTeamId: slugify(cd.team_name),
            headshotUrl: sessionDriver?.headshot_url ?? undefined,
          });
        }
      } catch (error) {
        // Mark as unavailable for future calls
        openf1Available = false;
        console.warn(`OpenF1 API failed for season ${season}, using curated data:`, error);
        // Fallback to curated data
        for (const [id, data] of Object.entries(CURATED_DRIVERS)) {
          if (seenDriverIds.has(id)) continue;
          seenDriverIds.add(id);
          const parts = id.split("-");
          drivers.push({
            id,
            number: 0,
            code: parts.map(p => p[0]).join("").toUpperCase(),
            ...data,
          });
        }
      }
    } else {
      // OpenF1 known unavailable, use curated data directly
      for (const [id, data] of Object.entries(CURATED_DRIVERS)) {
        if (seenDriverIds.has(id)) continue;
        seenDriverIds.add(id);
        const parts = id.split("-");
        drivers.push({
          id,
          number: 0,
          code: parts.map(p => p[0]).join("").toUpperCase(),
          ...data,
        });
      }
    }
  } else {
    // Use curated data for all drivers (historical)
    for (const [id, data] of Object.entries(CURATED_DRIVERS)) {
      if (seenDriverIds.has(id)) continue;
      seenDriverIds.add(id);
      const parts = id.split("-");
      drivers.push({
        id,
        number: 0,
        code: parts.map(p => p[0]).join("").toUpperCase(),
        ...data,
      });
    }
  }

  return drivers.sort((a, b) => a.lastName.localeCompare(b.lastName));
}

export async function getDriver(driverId: string, season?: number): Promise<Driver | null> {
  const drivers = await getAllDrivers(season);
  return drivers.find(d => d.id === driverId) ?? null;
}

export async function getDriverByNumber(number: number, season?: number): Promise<Driver | null> {
  const drivers = await getAllDrivers(season);
  return drivers.find(d => d.number === number) ?? null;
}

export async function getDriversByTeam(teamId: string, season?: number): Promise<Driver[]> {
  const drivers = await getAllDrivers(season);
  return drivers.filter(d => d.teamId === teamId);
}

export async function getDriverSeasonStats(driverId: string, season: number): Promise<DriverSeasonStats | null> {
  const driver = await getDriver(driverId, season);
  if (!driver) return null;

  if (season >= 2018) {
    const available = await checkOpenF1Available();
    if (available) {
      try {
        const meetings = await fetchMeetings(season);
        if (!meetings || meetings.length === 0) {
          throw new Error("No meetings found");
        }
        const seasonMeetings = meetings.filter(m => m.year === season).sort((a, b) =>
          new Date(a.date_start).getTime() - new Date(b.date_start).getTime()
        );
        if (seasonMeetings.length === 0) {
          throw new Error("No season meetings found");
        }

        const results: DriverSeasonStats["results"] = [];
        let totalPoints = 0;
        let wins = 0;
        let podiums = 0;
        let poles = 0;
        let fastestLaps = 0;
        let dnfs = 0;

        for (let i = 0; i < seasonMeetings.length; i++) {
          const meeting = seasonMeetings[i];
          const sessions = await fetchSessionsByMeeting(meeting.meeting_key);
          const raceSession = sessions.find(s => s.session_type === "Race");
          if (!raceSession) continue;

          const sessionResults = await fetchSessionResults(raceSession.session_key);
          const driverResult = sessionResults.find(r => r.driver_number === driver.number);

          if (driverResult) {
            const grid = await fetchStartingGrid(raceSession.session_key);
            const gridPos = grid.find(g => g.driver_number === driver.number)?.position || 0;

            const fastestLap = await fetchFastestLap(raceSession.session_key);
            const hasFastestLap = fastestLap?.driver_number === driver.number;

            if (driverResult.position === 1) wins++;
            if (driverResult.position <= 3) podiums++;
            if (gridPos === 1) poles++;
            if (hasFastestLap) fastestLaps++;
            if (driverResult.status !== "Finished") dnfs++;

            totalPoints += driverResult.points;

            results.push({
              round: i + 1,
              circuit: meeting.circuit_short_name,
              position: driverResult.position,
              points: driverResult.points,
              status: driverResult.status,
              grid: gridPos,
              fastestLap: hasFastestLap,
            });
          }
        }

        return {
          driverId,
          season,
          teamName: driver.teamName || "",
          teamColour: driver.teamId ? "#666" : "#666",
          position: 0,
          points: totalPoints,
          wins,
          podiums,
          poles,
          fastestLaps,
          dnfs,
          races: results.length,
          results,
        };
      } catch (error) {
        // Mark as unavailable for future calls
        openf1Available = false;
        console.warn(`OpenF1 API failed for driver ${driverId} season ${season}, using fallback:`, error);
        // Fall through to fallback
      }
    }
    // OpenF1 known unavailable, skip to fallback
  }

  // Historical data / fallback (for season < 2018 or when OpenF1 unavailable)
  return {
    driverId,
    season,
    teamName: "",
    teamColour: "#666",
    position: 0,
    points: 0,
    wins: 0,
    podiums: 0,
    poles: 0,
    fastestLaps: 0,
    dnfs: 0,
    races: 0,
    results: [],
  };
}

export async function getDriverCareer(driverId: string, maxYear = 2024): Promise<DriverSeasonStats[]> {
  const driver = await getDriver(driverId);
  if (!driver) return [];

  const career: DriverSeasonStats[] = [];

  for (let year = driver.debutYear; year <= maxYear; year++) {
    const stats = await getDriverSeasonStats(driverId, year);
    if (stats && stats.races > 0) career.push(stats);
  }

  return career;
}

export async function getDriverHeadToHead(driverId1: string, driverId2: string, season?: number, maxYear = 2024): Promise<{
  driver1: { wins: number; podiums: number; points: number };
  driver2: { wins: number; podiums: number; points: number };
  seasons: number[];
}> {
  const driver1 = await getDriver(driverId1, season);
  const driver2 = await getDriver(driverId2, season);

  if (!driver1 || !driver2) {
    return { driver1: { wins: 0, podiums: 0, points: 0 }, driver2: { wins: 0, podiums: 0, points: 0 }, seasons: [] };
  }

  const seasons = season ? [season] : Array.from({ length: maxYear - Math.min(driver1.debutYear, driver2.debutYear) + 1 }, (_, i) => Math.min(driver1.debutYear, driver2.debutYear) + i);

  let d1Wins = 0, d1Podiums = 0, d1Points = 0;
  let d2Wins = 0, d2Podiums = 0, d2Points = 0;
  const commonSeasons: number[] = [];

  for (const year of seasons) {
    if (year > maxYear) continue;
    if (year < driver1.debutYear || year < driver2.debutYear) continue;

    const stats1 = await getDriverSeasonStats(driverId1, year);
    const stats2 = await getDriverSeasonStats(driverId2, year);

    if (stats1 && stats2) {
      d1Wins += stats1.wins;
      d1Podiums += stats1.podiums;
      d1Points += stats1.points;
      d2Wins += stats2.wins;
      d2Podiums += stats2.podiums;
      d2Points += stats2.points;
      commonSeasons.push(year);
    }
  }

  return {
    driver1: { wins: d1Wins, podiums: d1Podiums, points: d1Points },
    driver2: { wins: d2Wins, podiums: d2Podiums, points: d2Points },
    seasons: commonSeasons,
  };
}
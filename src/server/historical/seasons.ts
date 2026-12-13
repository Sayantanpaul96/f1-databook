// Curated Historical F1 Data (Pre-2018)
// This supplements OpenF1 API which only covers 2018+

export interface HistoricalSeason {
  year: number;
  races: number;
  driversChampion: {
    name: string;
    team: string;
    points: number;
    wins: number;
  };
  constructorsChampion: {
    name: string;
    points: number;
    wins: number;
  };
  calendar: Array<{
    round: number;
    grandPrix: string;
    circuit: string;
    country: string;
    date: string;
    winner: {
      driver: string;
      team: string;
    };
    pole: {
      driver: string;
      team: string;
    };
    fastestLap: {
      driver: string;
      team: string;
    };
  }>;
}

export const HISTORICAL_SEASONS: HistoricalSeason[] = [
  {
    year: 2017,
    races: 20,
    driversChampion: { name: "Lewis Hamilton", team: "Mercedes", points: 363, wins: 9 },
    constructorsChampion: { name: "Mercedes", points: 668, wins: 12 },
    calendar: [
      { round: 1, grandPrix: "Australian Grand Prix", circuit: "Melbourne", country: "Australia", date: "2017-03-26", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Kimi Räikkönen", team: "Ferrari" } },
      { round: 2, grandPrix: "Chinese Grand Prix", circuit: "Shanghai", country: "China", date: "2017-04-09", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 3, grandPrix: "Bahrain Grand Prix", circuit: "Bahrain", country: "Bahrain", date: "2017-04-16", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Valtteri Bottas", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 4, grandPrix: "Russian Grand Prix", circuit: "Sochi", country: "Russia", date: "2017-04-30", winner: { driver: "Valtteri Bottas", team: "Mercedes" }, pole: { driver: "Valtteri Bottas", team: "Mercedes" }, fastestLap: { driver: "Valtteri Bottas", team: "Mercedes" } },
      { round: 5, grandPrix: "Spanish Grand Prix", circuit: "Barcelona", country: "Spain", date: "2017-05-14", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 6, grandPrix: "Monaco Grand Prix", circuit: "Monaco", country: "Monaco", date: "2017-05-28", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Kimi Räikkönen", team: "Ferrari" }, fastestLap: { driver: "Kimi Räikkönen", team: "Ferrari" } },
      { round: 7, grandPrix: "Canadian Grand Prix", circuit: "Montreal", country: "Canada", date: "2017-06-11", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 8, grandPrix: "Azerbaijan Grand Prix", circuit: "Baku", country: "Azerbaijan", date: "2017-06-25", winner: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 9, grandPrix: "Austrian Grand Prix", circuit: "Spielberg", country: "Austria", date: "2017-07-09", winner: { driver: "Valtteri Bottas", team: "Mercedes" }, pole: { driver: "Valtteri Bottas", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 10, grandPrix: "British Grand Prix", circuit: "Silverstone", country: "United Kingdom", date: "2017-07-16", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 11, grandPrix: "Hungarian Grand Prix", circuit: "Budapest", country: "Hungary", date: "2017-07-30", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 12, grandPrix: "Belgian Grand Prix", circuit: "Spa", country: "Belgium", date: "2017-08-27", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 13, grandPrix: "Italian Grand Prix", circuit: "Monza", country: "Italy", date: "2017-09-03", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lance Stroll", team: "Williams" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 14, grandPrix: "Singapore Grand Prix", circuit: "Singapore", country: "Singapore", date: "2017-09-17", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Kevin Magnussen", team: "Haas" } },
      { round: 15, grandPrix: "Malaysian Grand Prix", circuit: "Sepang", country: "Malaysia", date: "2017-10-01", winner: { driver: "Max Verstappen", team: "Red Bull Racing" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 16, grandPrix: "Japanese Grand Prix", circuit: "Suzuka", country: "Japan", date: "2017-10-08", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 17, grandPrix: "United States Grand Prix", circuit: "Austin", country: "United States", date: "2017-10-22", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 18, grandPrix: "Mexican Grand Prix", circuit: "Mexico", country: "Mexico", date: "2017-10-29", winner: { driver: "Max Verstappen", team: "Red Bull Racing" }, pole: { driver: "Sebastian Vettel", team: "Ferrari" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 19, grandPrix: "Brazilian Grand Prix", circuit: "Sao Paulo", country: "Brazil", date: "2017-11-12", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Valtteri Bottas", team: "Mercedes" }, fastestLap: { driver: "Sebastian Vettel", team: "Ferrari" } },
      { round: 20, grandPrix: "Abu Dhabi Grand Prix", circuit: "Yas Marina", country: "United Arab Emirates", date: "2017-11-26", winner: { driver: "Valtteri Bottas", team: "Mercedes" }, pole: { driver: "Valtteri Bottas", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
    ],
  },
  {
    year: 2016,
    races: 21,
    driversChampion: { name: "Nico Rosberg", team: "Mercedes", points: 385, wins: 9 },
    constructorsChampion: { name: "Mercedes", points: 765, wins: 19 },
    calendar: [
      { round: 1, grandPrix: "Australian Grand Prix", circuit: "Melbourne", country: "Australia", date: "2016-03-20", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 2, grandPrix: "Bahrain Grand Prix", circuit: "Bahrain", country: "Bahrain", date: "2016-04-03", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 3, grandPrix: "Chinese Grand Prix", circuit: "Shanghai", country: "China", date: "2016-04-17", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 4, grandPrix: "Russian Grand Prix", circuit: "Sochi", country: "Russia", date: "2016-05-01", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Kimi Räikkönen", team: "Ferrari" } },
      { round: 5, grandPrix: "Spanish Grand Prix", circuit: "Barcelona", country: "Spain", date: "2016-05-15", winner: { driver: "Max Verstappen", team: "Red Bull Racing" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 6, grandPrix: "Monaco Grand Prix", circuit: "Monaco", country: "Monaco", date: "2016-05-29", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 7, grandPrix: "Canadian Grand Prix", circuit: "Montreal", country: "Canada", date: "2016-06-12", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 8, grandPrix: "European Grand Prix", circuit: "Baku", country: "Azerbaijan", date: "2016-06-19", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 9, grandPrix: "Austrian Grand Prix", circuit: "Spielberg", country: "Austria", date: "2016-07-03", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 10, grandPrix: "British Grand Prix", circuit: "Silverstone", country: "United Kingdom", date: "2016-07-10", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 11, grandPrix: "Hungarian Grand Prix", circuit: "Budapest", country: "Hungary", date: "2016-07-24", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 12, grandPrix: "German Grand Prix", circuit: "Hockenheim", country: "Germany", date: "2016-07-31", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 13, grandPrix: "Belgian Grand Prix", circuit: "Spa", country: "Belgium", date: "2016-08-28", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 14, grandPrix: "Italian Grand Prix", circuit: "Monza", country: "Italy", date: "2016-09-04", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 15, grandPrix: "Singapore Grand Prix", circuit: "Singapore", country: "Singapore", date: "2016-09-18", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 16, grandPrix: "Malaysian Grand Prix", circuit: "Sepang", country: "Malaysia", date: "2016-10-02", winner: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 17, grandPrix: "Japanese Grand Prix", circuit: "Suzuka", country: "Japan", date: "2016-10-09", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 18, grandPrix: "United States Grand Prix", circuit: "Austin", country: "United States", date: "2016-10-23", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 19, grandPrix: "Mexican Grand Prix", circuit: "Mexico", country: "Mexico", date: "2016-10-30", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 20, grandPrix: "Brazilian Grand Prix", circuit: "Sao Paulo", country: "Brazil", date: "2016-11-13", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 21, grandPrix: "Abu Dhabi Grand Prix", circuit: "Yas Marina", country: "United Arab Emirates", date: "2016-11-27", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
    ],
  },
  {
    year: 2015,
    races: 19,
    driversChampion: { name: "Lewis Hamilton", team: "Mercedes", points: 381, wins: 10 },
    constructorsChampion: { name: "Mercedes", points: 703, wins: 16 },
    calendar: [
      { round: 1, grandPrix: "Australian Grand Prix", circuit: "Melbourne", country: "Australia", date: "2015-03-15", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 2, grandPrix: "Malaysian Grand Prix", circuit: "Sepang", country: "Malaysia", date: "2015-03-29", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 3, grandPrix: "Chinese Grand Prix", circuit: "Shanghai", country: "China", date: "2015-04-12", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 4, grandPrix: "Bahrain Grand Prix", circuit: "Bahrain", country: "Bahrain", date: "2015-04-19", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 5, grandPrix: "Spanish Grand Prix", circuit: "Barcelona", country: "Spain", date: "2015-05-10", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 6, grandPrix: "Monaco Grand Prix", circuit: "Monaco", country: "Monaco", date: "2015-05-24", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 7, grandPrix: "Canadian Grand Prix", circuit: "Montreal", country: "Canada", date: "2015-06-07", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 8, grandPrix: "Austrian Grand Prix", circuit: "Spielberg", country: "Austria", date: "2015-06-21", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 9, grandPrix: "British Grand Prix", circuit: "Silverstone", country: "United Kingdom", date: "2015-07-05", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 10, grandPrix: "Hungarian Grand Prix", circuit: "Budapest", country: "Hungary", date: "2015-07-26", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 11, grandPrix: "Belgian Grand Prix", circuit: "Spa", country: "Belgium", date: "2015-08-23", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 12, grandPrix: "Italian Grand Prix", circuit: "Monza", country: "Italy", date: "2015-09-06", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 13, grandPrix: "Singapore Grand Prix", circuit: "Singapore", country: "Singapore", date: "2015-09-20", winner: { driver: "Sebastian Vettel", team: "Ferrari" }, pole: { driver: "Sebastian Vettel", team: "Ferrari" }, fastestLap: { driver: "Daniel Ricciardo", team: "Red Bull Racing" } },
      { round: 14, grandPrix: "Japanese Grand Prix", circuit: "Suzuka", country: "Japan", date: "2015-09-27", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 15, grandPrix: "Russian Grand Prix", circuit: "Sochi", country: "Russia", date: "2015-10-11", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Valtteri Bottas", team: "Williams" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 16, grandPrix: "United States Grand Prix", circuit: "Austin", country: "United States", date: "2015-10-25", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 17, grandPrix: "Mexican Grand Prix", circuit: "Mexico", country: "Mexico", date: "2015-11-01", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 18, grandPrix: "Brazilian Grand Prix", circuit: "Sao Paulo", country: "Brazil", date: "2015-11-15", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 19, grandPrix: "Abu Dhabi Grand Prix", circuit: "Yas Marina", country: "United Arab Emirates", date: "2015-11-29", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
    ],
  },
  {
    year: 2014,
    races: 19,
    driversChampion: { name: "Lewis Hamilton", team: "Mercedes", points: 384, wins: 11 },
    constructorsChampion: { name: "Mercedes", points: 701, wins: 16 },
    calendar: [
      { round: 1, grandPrix: "Australian Grand Prix", circuit: "Melbourne", country: "Australia", date: "2014-03-16", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 2, grandPrix: "Malaysian Grand Prix", circuit: "Sepang", country: "Malaysia", date: "2014-03-30", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 3, grandPrix: "Bahrain Grand Prix", circuit: "Bahrain", country: "Bahrain", date: "2014-04-06", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 4, grandPrix: "Chinese Grand Prix", circuit: "Shanghai", country: "China", date: "2014-04-20", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 5, grandPrix: "Spanish Grand Prix", circuit: "Barcelona", country: "Spain", date: "2014-05-11", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 6, grandPrix: "Monaco Grand Prix", circuit: "Monaco", country: "Monaco", date: "2014-05-25", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 7, grandPrix: "Canadian Grand Prix", circuit: "Montreal", country: "Canada", date: "2014-06-08", winner: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 8, grandPrix: "Austrian Grand Prix", circuit: "Spielberg", country: "Austria", date: "2014-06-22", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 9, grandPrix: "British Grand Prix", circuit: "Silverstone", country: "United Kingdom", date: "2014-07-06", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 10, grandPrix: "German Grand Prix", circuit: "Hockenheim", country: "Germany", date: "2014-07-20", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 11, grandPrix: "Hungarian Grand Prix", circuit: "Budapest", country: "Hungary", date: "2014-07-27", winner: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 12, grandPrix: "Belgian Grand Prix", circuit: "Spa", country: "Belgium", date: "2014-08-24", winner: { driver: "Daniel Ricciardo", team: "Red Bull Racing" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 13, grandPrix: "Italian Grand Prix", circuit: "Monza", country: "Italy", date: "2014-09-07", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 14, grandPrix: "Singapore Grand Prix", circuit: "Singapore", country: "Singapore", date: "2014-09-21", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 15, grandPrix: "Japanese Grand Prix", circuit: "Suzuka", country: "Japan", date: "2014-10-05", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 16, grandPrix: "Russian Grand Prix", circuit: "Sochi", country: "Russia", date: "2014-10-12", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 17, grandPrix: "United States Grand Prix", circuit: "Austin", country: "United States", date: "2014-11-02", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
      { round: 18, grandPrix: "Brazilian Grand Prix", circuit: "Sao Paulo", country: "Brazil", date: "2014-11-09", winner: { driver: "Nico Rosberg", team: "Mercedes" }, pole: { driver: "Nico Rosberg", team: "Mercedes" }, fastestLap: { driver: "Nico Rosberg", team: "Mercedes" } },
      { round: 19, grandPrix: "Abu Dhabi Grand Prix", circuit: "Yas Marina", country: "United Arab Emirates", date: "2014-11-23", winner: { driver: "Lewis Hamilton", team: "Mercedes" }, pole: { driver: "Lewis Hamilton", team: "Mercedes" }, fastestLap: { driver: "Lewis Hamilton", team: "Mercedes" } },
    ],
  },
];

export function getHistoricalSeason(year: number): HistoricalSeason | null {
  return HISTORICAL_SEASONS.find(s => s.year === year) || null;
}

export function getAllHistoricalSeasons(): HistoricalSeason[] {
  return [...HISTORICAL_SEASONS].sort((a, b) => b.year - a.year);
}

export function isHistoricalYear(year: number): boolean {
  return year < 2018;
}
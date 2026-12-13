// Services Index - Export all domain services

export * from "./teams";
export * from "./drivers";
export * from "./circuits";
export * from "./championship";
export * from "./races";

// Re-export types
export type {
  Team,
  TeamSeasonStats,
} from "./teams";

export type {
  Driver,
  DriverSeasonStats,
} from "./drivers";

export type {
  Circuit,
  CircuitSeasonStats,
} from "./circuits";

export type {
  ChampionshipStanding,
  ChampionshipSeason,
  ChampionshipStats,
} from "./championship";

export type {
  RaceResult,
  RaceSession,
  RaceCalendarEvent,
} from "./races";
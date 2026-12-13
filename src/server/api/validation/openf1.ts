// Zod Validation Schemas for OpenF1 API Responses

import { z } from "zod";

// Meeting/Event schemas - more lenient for incomplete API data
export const MeetingSchema = z.object({
  meeting_key: z.number().int().positive().default(0),
  meeting_name: z.string().min(1).default(""),
  meeting_official_name: z.string().min(1).default(""),
  meeting_code: z.string().min(1).default(""),
  circuit_short_name: z.string().min(1).default(""),
  country_code: z.string().length(3).default("XXX"),
  country_name: z.string().min(1).default(""),
  location: z.string().min(1).default(""),
  date_start: z.string().default("2024-01-01T00:00:00Z"),
  gmt_offset: z.string().default("+00:00"),
  intervals: z.number().int().nonnegative().default(0),
  meeting_spotter_guide_url: z.string().url().optional().nullable(),
  year: z.number().int().min(1950).max(2100).default(2024),
});

export const MeetingsArraySchema = z.array(MeetingSchema);

// Session schemas - more lenient for API variations
export const SessionSchema = z.object({
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
  session_name: z.string().min(1).default(""),
  session_type: z.string().default(""),
  date_start: z.string().default("2024-01-01T00:00:00Z"),
  date_end: z.string().default("2024-01-01T00:00:00Z"),
  gmt_offset: z.string().default("+00:00"),
  year: z.number().int().min(1950).max(2100).default(2024),
  circuit_short_name: z.string().min(1).default(""),
});

export const SessionsArraySchema = z.array(SessionSchema);

// Driver schemas - more lenient for API inconsistencies
export const DriverSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  broadcast_name: z.string().min(1).default(""),
  full_name: z.string().min(1).default(""),
  first_name: z.string().min(1).default(""),
  last_name: z.string().min(1).default(""),
  name_acronym: z.string().length(3).default(""),
  team_name: z.string().min(1).default(""),
  team_colour: z.string().default("#666666"),
  headshot_url: z.string().url().optional().nullable(),
  country_code: z.string().length(3).default("XXX"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const DriversArraySchema = z.array(DriverSchema);

// Championship Driver schemas - more lenient for incomplete API data
export const ChampionshipDriverSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  first_name: z.string().min(1).default(""),
  last_name: z.string().min(1).default(""),
  team_name: z.string().min(1).default(""),
  team_colour: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#666666"),
  points: z.number().int().nonnegative().default(0),
  position: z.number().int().positive().default(0),
  wins: z.number().int().nonnegative().default(0),
  podiums: z.number().int().nonnegative().default(0),
  poles: z.number().int().nonnegative().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const ChampionshipDriversArraySchema = z.array(ChampionshipDriverSchema);

// Championship Team schemas - more lenient for incomplete API data
export const ChampionshipTeamSchema = z.object({
  team_name: z.string().min(1).default(""),
  team_colour: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#666666"),
  points: z.number().int().nonnegative().default(0),
  position: z.number().int().positive().default(0),
  wins: z.number().int().nonnegative().default(0),
  podiums: z.number().int().nonnegative().default(0),
  poles: z.number().int().nonnegative().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const ChampionshipTeamsArraySchema = z.array(ChampionshipTeamSchema);

// Lap schemas - more lenient for API inconsistencies (handles null/undefined)
const numDef = (min?: number) => z.union([z.number().min(min ?? -Infinity), z.null()]).transform(v => v ?? 0).default(0);
const posNumDef = () => z.union([z.number().positive(), z.null()]).transform(v => v ?? 0).default(0);
const boolDef = () => z.union([z.boolean(), z.null()]).transform(v => v ?? false).default(false);
const strDef = (def = "2024-01-01T00:00:00Z") => z.union([z.string(), z.null()]).transform(v => v ?? def).default(def);

export const LapSchema = z.object({
  driver_number: numDef(1).refine(n => n === 0 || (n >= 1 && n <= 99), { message: "driver_number must be 1-99" }),
  lap_number: posNumDef(),
  lap_duration: posNumDef(),
  sector_1: numDef(),
  sector_2: numDef(),
  sector_3: numDef(),
  speed_trap_1: numDef(),
  speed_trap_2: numDef(),
  speed_trap_fl: numDef(),
  is_pit_out_lap: boolDef(),
  date_start: strDef(),
  session_key: posNumDef(),
  meeting_key: posNumDef(),
});

export const LapsArraySchema = z.array(LapSchema);

// Starting Grid schemas
export const StartingGridSchema = z.object({
  driver_number: z.number().int().min(1).max(99),
  position: z.number().int().positive(),
  session_key: z.number().int().positive(),
  meeting_key: z.number().int().positive(),
});

export const StartingGridArraySchema = z.array(StartingGridSchema);

// Session Result schemas - more lenient for API inconsistencies
export const SessionResultSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0).or(z.null().transform(() => 0)),
  position: z.number().int().positive().default(0).or(z.null().transform(() => 0)),
  points: z.number().nonnegative().default(0).or(z.null().transform(() => 0)),
  number_of_laps: z.number().int().nonnegative().default(0).or(z.null().transform(() => 0)),
  gap_to_leader: z.union([z.string(), z.number()]).or(z.null().transform(() => "")).default(""),
  interval_to_position_ahead: z.union([z.string()]).or(z.null().transform(() => "")).or(z.undefined().transform(() => "")).default(""),
  status: z.union([z.string()]).or(z.null().transform(() => "")).or(z.undefined().transform(() => "")).default(""),
  session_key: z.number().int().positive().default(0).or(z.null().transform(() => 0)),
  meeting_key: z.number().int().positive().default(0).or(z.null().transform(() => 0)),
});

export const SessionResultsArraySchema = z.array(SessionResultSchema);

// Intervals schemas (live timing)
export const IntervalsSchema = z.object({
  driver_number: z.number().int().min(1).max(99),
  gap_to_leader: z.string(),
  interval_to_position_ahead: z.string(),
  date: z.string().datetime(),
  session_key: z.number().int().positive(),
  meeting_key: z.number().int().positive(),
});

export const IntervalsArraySchema = z.array(IntervalsSchema);

// Pit Stops schemas - more lenient for API inconsistencies
export const PitStopsSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  lap_number: z.number().int().positive().default(0),
  pit_duration: z.number().positive().default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const PitStopsArraySchema = z.array(PitStopsSchema);

// Stints schemas - more lenient for API inconsistencies
export const StintsSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  stint_number: z.number().int().nonnegative().default(0),
  compound: z.string().min(1).default(""),
  tyre_age_at_start: z.number().int().nonnegative().default(0),
  lap_start: z.number().int().nonnegative().default(0),
  lap_end: z.number().int().nonnegative().default(0),
  session_key: z.number().int().nonnegative().default(0),
  meeting_key: z.number().int().nonnegative().default(0),
});

export const StintsArraySchema = z.array(StintsSchema);

// Track Conditions schemas - more lenient for API inconsistencies
export const TrackConditionsSchema = z.object({
  air_temperature: z.number().default(0),
  humidity: z.number().min(0).max(100).default(0),
  pressure: z.number().positive().default(1013),
  rainfall: z.number().min(0).max(1).default(0),
  track_temperature: z.number().default(0),
  wind_direction: z.number().min(0).max(360).default(0),
  wind_speed: z.number().nonnegative().default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const TrackConditionsArraySchema = z.array(TrackConditionsSchema);

// Weather schemas - more lenient for API inconsistencies
export const WeatherSchema = z.object({
  air_temperature: z.number().default(0),
  humidity: z.number().min(0).max(100).default(0),
  pressure: z.number().positive().default(1013),
  rainfall: z.number().min(0).max(1).default(0),
  track_temperature: z.number().default(0),
  wind_direction: z.number().min(0).max(360).default(0),
  wind_speed: z.number().nonnegative().default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const WeatherArraySchema = z.array(WeatherSchema);

// Race Control schemas - more lenient for API inconsistencies
export const RaceControlSchema = z.object({
  category: z.string().nullable().default(""),
  flag: z.string().nullable().default(""),
  scope: z.string().nullable().default(""),
  sector: z.number().int().nonnegative().nullable().default(0),
  message: z.string().nullable().default(""),
  driver_number: z.number().int().min(1).max(99).nullable().default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const RaceControlArraySchema = z.array(RaceControlSchema);

// Car Data schemas - more lenient for API inconsistencies
export const CarDataSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  speed: z.number().nonnegative().default(0),
  rpm: z.number().nonnegative().default(0),
  gear: z.number().int().min(0).max(8).default(0),
  throttle: z.number().min(0).max(100).default(0),
  brake: z.number().min(0).max(100).default(0),
  drs: z.number().int().min(0).max(1).default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const CarDataArraySchema = z.array(CarDataSchema);

// Location Data schemas - more lenient for API inconsistencies
export const LocationSchema = z.object({
  driver_number: z.number().int().min(1).max(99).default(0),
  x: z.number().default(0),
  y: z.number().default(0),
  z: z.number().default(0),
  date: z.string().default("2024-01-01T00:00:00Z"),
  session_key: z.number().int().positive().default(0),
  meeting_key: z.number().int().positive().default(0),
});

export const LocationArraySchema = z.array(LocationSchema);

// Input validation schemas
export const YearParamSchema = z.coerce.number().int().min(1950).max(2100);
export const MeetingKeyParamSchema = z.coerce.number().int().positive();
export const SessionKeyParamSchema = z.coerce.number().int().positive();
export const DriverNumberParamSchema = z.coerce.number().int().min(1).max(99);
export const SessionTypeParamSchema = z.enum([
  "Practice 1", "Practice 2", "Practice 3",
  "Qualifying", "Sprint Qualifying", "Sprint", "Race"
]);

// Type inference helpers
export type Meeting = z.infer<typeof MeetingSchema>;
export type Session = z.infer<typeof SessionSchema>;
export type Driver = z.infer<typeof DriverSchema>;
export type ChampionshipDriver = z.infer<typeof ChampionshipDriverSchema>;
export type ChampionshipTeam = z.infer<typeof ChampionshipTeamSchema>;
export type Lap = z.infer<typeof LapSchema>;
export type StartingGrid = z.infer<typeof StartingGridSchema>;
export type SessionResult = z.infer<typeof SessionResultSchema>;
export type Intervals = z.infer<typeof IntervalsSchema>;
export type PitStops = z.infer<typeof PitStopsSchema>;
export type Stints = z.infer<typeof StintsSchema>;
export type TrackConditions = z.infer<typeof TrackConditionsSchema>;
export type Weather = z.infer<typeof WeatherSchema>;
export type RaceControl = z.infer<typeof RaceControlSchema>;
export type CarData = z.infer<typeof CarDataSchema>;
export type Location = z.infer<typeof LocationSchema>;

// Validation functions
export function validateMeetings(data: unknown): Meeting[] {
  return MeetingsArraySchema.parse(data);
}

export function validateSessions(data: unknown): Session[] {
  return SessionsArraySchema.parse(data);
}

export function validateDrivers(data: unknown): Driver[] {
  return DriversArraySchema.parse(data);
}

export function validateChampionshipDrivers(data: unknown): ChampionshipDriver[] {
  return ChampionshipDriversArraySchema.parse(data);
}

export function validateChampionshipTeams(data: unknown): ChampionshipTeam[] {
  return ChampionshipTeamsArraySchema.parse(data);
}

export function validateLaps(data: unknown): Lap[] {
  return LapsArraySchema.parse(data);
}

export function validateStartingGrid(data: unknown): StartingGrid[] {
  return StartingGridArraySchema.parse(data);
}

export function validateSessionResults(data: unknown): SessionResult[] {
  return SessionResultsArraySchema.parse(data);
}

export function validateIntervals(data: unknown): Intervals[] {
  return IntervalsArraySchema.parse(data);
}

export function validatePitStops(data: unknown): PitStops[] {
  return PitStopsArraySchema.parse(data);
}

export function validateStints(data: unknown): Stints[] {
  return StintsArraySchema.parse(data);
}

export function validateTrackConditions(data: unknown): TrackConditions[] {
  return TrackConditionsArraySchema.parse(data);
}

export function validateWeather(data: unknown): Weather[] {
  return WeatherArraySchema.parse(data);
}

export function validateRaceControl(data: unknown): RaceControl[] {
  return RaceControlArraySchema.parse(data);
}

export function validateCarData(data: unknown): CarData[] {
  return CarDataArraySchema.parse(data);
}

export function validateLocation(data: unknown): Location[] {
  return LocationArraySchema.parse(data);
}
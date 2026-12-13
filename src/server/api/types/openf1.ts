// OpenF1 API Response Types
// Based on https://openf1.org/docs/#api-endpoints

export interface OpenF1Meeting {
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  meeting_code: string;
  circuit_short_name: string;
  country_code: string;
  country_name: string;
  location: string;
  date_start: string;
  gmt_offset: string;
  intervals: number;
  meeting_spotter_guide_url?: string;
  year: number;
}

export interface OpenF1Session {
  session_key: number;
  meeting_key: number;
  session_name: string;
  session_type: string;
  date_start: string;
  date_end: string;
  gmt_offset: string;
  year: number;
  circuit_short_name: string;
}

export interface OpenF1Driver {
  driver_number: number;
  broadcast_name: string;
  full_name: string;
  first_name: string;
  last_name: string;
  name_acronym: string;
  team_name: string;
  team_colour: string;
  headshot_url?: string;
  country_code: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1ChampionshipDriver {
  driver_number: number;
  first_name: string;
  last_name: string;
  team_name: string;
  team_colour: string;
  points: number;
  position: number;
  wins: number;
  podiums: number;
  poles: number;
  meeting_key: number;
}

export interface OpenF1ChampionshipTeam {
  team_name: string;
  team_colour: string;
  points: number;
  position: number;
  wins: number;
  podiums: number;
  poles: number;
  meeting_key: number;
}

export interface OpenF1Lap {
  driver_number: number;
  lap_number: number;
  lap_duration: number;
  sector_1: number;
  sector_2: number;
  sector_3: number;
  speed_trap_1: number;
  speed_trap_2: number;
  speed_trap_fl: number;
  is_pit_out_lap: boolean;
  date_start: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1StartingGrid {
  driver_number: number;
  position: number;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1SessionResult {
  driver_number: number;
  position: number;
  points: number;
  number_of_laps: number;
  gap_to_leader: string;
  interval_to_position_ahead: string;
  status: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1Intervals {
  driver_number: number;
  gap_to_leader: string;
  interval_to_position_ahead: string;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1PitStops {
  driver_number: number;
  lap_number: number;
  pit_duration: number;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1Stints {
  driver_number: number;
  stint_number: number;
  compound: string;
  tyre_age_at_start: number;
  lap_start: number;
  lap_end: number;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1TrackConditions {
  air_temperature: number;
  humidity: number;
  pressure: number;
  rainfall: number;
  track_temperature: number;
  wind_direction: number;
  wind_speed: number;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1Weather {
  air_temperature: number;
  humidity: number;
  pressure: number;
  rainfall: number;
  track_temperature: number;
  wind_direction: number;
  wind_speed: number;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1RaceControl {
  category: string;
  flag: string;
  scope: string;
  sector: number;
  message: string;
  driver_number: number;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1Drivers {
  driver_number: number;
  broadcast_name: string;
  full_name: string;
  first_name: string;
  last_name: string;
  name_acronym: string;
  team_name: string;
  team_colour: string;
  headshot_url?: string;
  country_code: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1CarData {
  driver_number: number;
  speed: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  drs: number;
  date: string;
  session_key: number;
  meeting_key: number;
}

export interface OpenF1Location {
  driver_number: number;
  x: number;
  y: number;
  z: number;
  date: string;
  session_key: number;
  meeting_key: number;
}
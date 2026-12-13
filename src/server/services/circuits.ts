// Circuits Domain Service
// Combines OpenF1 data with curated historical data

import { fetchMeetings, fetchSessionsByMeeting } from "../api/endpoints/meetings";
import { fetchDriversBySession } from "../api/endpoints/drivers";
import { fetchLaps, fetchFastestLap, fetchSessionResults, fetchStartingGrid } from "../api/endpoints/results";

// Track OpenF1 API availability to reduce warning noise
let openf1Available: boolean | null = null;
async function checkOpenF1Available(): Promise<boolean> {
  if (openf1Available !== null) return openf1Available;
  try {
    await fetchMeetings(2024);
    openf1Available = true;
  } catch {
    openf1Available = false;
  }
  return openf1Available;
}

export interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number; // in km
  laps: number;
  corners: number;
  firstGP: number;
  lastGP: number;
  totalRaces: number;
  mapUrl?: string;
  layoutUrl?: string;
  imageUrl?: string;
  description: string;
  altitude: number;
  drsZones: number;
  fastestLap?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  };
  lapRecord?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  type: "permanent" | "street" | "road";
}

export interface CircuitSeasonStats {
  circuitId: string;
  season: number;
  layout?: string;
  races: number;
  winner?: {
    driver: string;
    team: string;
    time: string;
  };
  polePosition?: {
    driver: string;
    team: string;
    time: string;
  };
  fastestLap?: {
    driver: string;
    team: string;
    time: string;
  };
}

export interface CircuitWinner {
  season: number;
  driver: string;
  team: string;
  time: string;
  laps: number;
  grid: number;
}

// Curated historical circuit data
const CURATED_CIRCUITS: Record<string, Omit<Circuit, "id" | "name">> = {
  "monaco": {
    fullName: "Circuit de Monaco",
    country: "Monaco",
    countryCode: "MCO",
    city: "Monte Carlo",
    length: 3.337,
    laps: 78,
    corners: 19,
    firstGP: 1950,
    lastGP: 2024,
    totalRaces: 69,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Monaco_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Monaco_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Monaco_Circuit.png.transform/7col/image.png",
    description: "The crown jewel of Formula 1, Monaco is the ultimate street circuit. Winding through the streets of Monte Carlo, it offers zero margin for error with its narrow confines, elevation changes, and iconic corners like Casino Square, the Tunnel, and the Swimming Pool complex. Overtaking is nearly impossible, making qualifying absolutely critical.",
    altitude: 0,
    drsZones: 1,
    fastestLap: { time: "1:12.909", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    lapRecord: { time: "1:12.909", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    coordinates: { lat: 43.7347, lng: 7.4206 },
    type: "street",
  },
  "silverstone": {
    fullName: "Silverstone Circuit",
    country: "United Kingdom",
    countryCode: "GBR",
    city: "Silverstone",
    length: 5.891,
    laps: 52,
    corners: 18,
    firstGP: 1950,
    lastGP: 2024,
    totalRaces: 58,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Great_Britain_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Great_Britain_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Great_Britain_Circuit.png.transform/7col/image.png",
    description: "The birthplace of Formula 1, Silverstone evolved from a World War II airfield into one of the fastest and most flowing circuits on the calendar. High-speed sequences like Maggots, Becketts, and Chapel test both car and driver to the limit, while the Hangar Straight offers prime overtaking opportunities.",
    altitude: 150,
    drsZones: 2,
    fastestLap: { time: "1:27.097", driver: "Max Verstappen", year: 2020, team: "Red Bull Racing" },
    lapRecord: { time: "1:27.097", driver: "Max Verstappen", year: 2020, team: "Red Bull Racing" },
    coordinates: { lat: 52.0786, lng: -1.0169 },
    type: "permanent",
  },
  "spa": {
    fullName: "Circuit de Spa-Francorchamps",
    country: "Belgium",
    countryCode: "BEL",
    city: "Stavelot",
    length: 7.004,
    laps: 44,
    corners: 19,
    firstGP: 1950,
    lastGP: 2024,
    totalRaces: 56,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Belgium_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Belgium_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Belgium_Circuit.png.transform/7col/image.png",
    description: "The longest circuit on the calendar and widely considered the drivers' favorite. Spa's 7km lap through the Ardennes forest features iconic corners like Eau Rouge/Raidillon, Kemmel Straight, and Pouhon. The unpredictable weather adds an extra layer of complexity, often creating mixed conditions across the circuit.",
    altitude: 400,
    drsZones: 2,
    fastestLap: { time: "1:41.252", driver: "Valtteri Bottas", year: 2018, team: "Mercedes" },
    lapRecord: { time: "1:41.252", driver: "Valtteri Bottas", year: 2018, team: "Mercedes" },
    coordinates: { lat: 50.4372, lng: 5.9714 },
    type: "permanent",
  },
  "monza": {
    fullName: "Autodromo Nazionale Monza",
    country: "Italy",
    countryCode: "ITA",
    city: "Monza",
    length: 5.793,
    laps: 53,
    corners: 11,
    firstGP: 1950,
    lastGP: 2024,
    totalRaces: 73,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Italy_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Italy_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Italy_Circuit.png.transform/7col/image.png",
    description: "The Temple of Speed. Monza's long straights and low-downforce configuration make it the fastest circuit on the calendar. The historic banking is gone, but the Curva Grande, Lesmo corners, and Parabolica remain iconic. The passionate Tifosi create an atmosphere unlike any other.",
    altitude: 160,
    drsZones: 2,
    fastestLap: { time: "1:21.046", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    lapRecord: { time: "1:21.046", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    coordinates: { lat: 45.6195, lng: 9.2811 },
    type: "permanent",
  },
  "suzuka": {
    fullName: "Suzuka International Racing Course",
    country: "Japan",
    countryCode: "JPN",
    city: "Suzuka",
    length: 5.807,
    laps: 53,
    corners: 18,
    firstGP: 1987,
    lastGP: 2024,
    totalRaces: 33,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Japan_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Japan_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Japan_Circuit.png.transform/7col/image.png",
    description: "One of the few figure-eight circuits in the world, Suzuka is a technical masterpiece. The high-speed 130R, the demanding Spoon Curve, and the Degner curves test every aspect of a car's performance. The unique crossover bridge and passionate Japanese fans make it a calendar highlight.",
    altitude: 50,
    drsZones: 1,
    fastestLap: { time: "1:30.983", driver: "Lewis Hamilton", year: 2019, team: "Mercedes" },
    lapRecord: { time: "1:30.983", driver: "Lewis Hamilton", year: 2019, team: "Mercedes" },
    coordinates: { lat: 34.8431, lng: 136.541 },
    type: "permanent",
  },
  "interlagos": {
    fullName: "Autódromo José Carlos Pace",
    country: "Brazil",
    countryCode: "BRA",
    city: "São Paulo",
    length: 4.309,
    laps: 71,
    corners: 15,
    firstGP: 1973,
    lastGP: 2024,
    totalRaces: 41,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Brazil_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Brazil_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Brazil_Circuit.png.transform/7col/image.png",
    description: "Interlagos combines elevation changes, anti-clockwise running, and a stadium-like atmosphere. The Senna S, the long Reta Oposta straight, and the multi-apex Turn 12 create genuine overtaking opportunities. The circuit has a rich history of championship-deciding moments.",
    altitude: 800,
    drsZones: 2,
    fastestLap: { time: "1:10.540", driver: "Valtteri Bottas", year: 2018, team: "Mercedes" },
    lapRecord: { time: "1:10.540", driver: "Valtteri Bottas", year: 2018, team: "Mercedes" },
    coordinates: { lat: -23.7036, lng: -46.6997 },
    type: "permanent",
  },
  "melbourne": {
    fullName: "Albert Park Circuit",
    country: "Australia",
    countryCode: "AUS",
    city: "Melbourne",
    length: 5.278,
    laps: 58,
    corners: 14,
    firstGP: 1996,
    lastGP: 2024,
    totalRaces: 27,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Australia_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Australia_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Australia_Circuit.png.transform/7col/image.png",
    description: "A semi-street circuit set in a public park around Albert Park Lake. The 2022 redesign increased speeds and overtaking opportunities while retaining the fast, flowing nature of the original layout. The lake backdrop and Melbourne's unpredictable weather add to the spectacle.",
    altitude: 10,
    drsZones: 3,
    fastestLap: { time: "1:19.813", driver: "Charles Leclerc", year: 2024, team: "Ferrari" },
    lapRecord: { time: "1:19.813", driver: "Charles Leclerc", year: 2024, team: "Ferrari" },
    coordinates: { lat: -37.8497, lng: 144.968 },
    type: "street",
  },
  "bahrain": {
    fullName: "Bahrain International Circuit",
    country: "Bahrain",
    countryCode: "BHR",
    city: "Sakhir",
    length: 5.412,
    laps: 57,
    corners: 15,
    firstGP: 2004,
    lastGP: 2024,
    totalRaces: 19,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png.transform/7col/image.png",
    description: "A purpose-built desert circuit with multiple layout options. The main Grand Prix circuit features heavy braking zones at Turns 1 and 4, creating excellent overtaking opportunities. The floodlit night race adds a unique visual spectacle, while the abrasive surface challenges tyre management.",
    altitude: 10,
    drsZones: 3,
    fastestLap: { time: "1:31.447", driver: "Pedro de la Rosa", year: 2005, team: "McLaren" },
    lapRecord: { time: "1:31.447", driver: "Pedro de la Rosa", year: 2005, team: "McLaren" },
    coordinates: { lat: 26.0325, lng: 50.5106 },
    type: "permanent",
  },
  "cota": {
    fullName: "Circuit of the Americas",
    country: "United States",
    countryCode: "USA",
    city: "Austin",
    length: 5.513,
    laps: 56,
    corners: 20,
    firstGP: 2012,
    lastGP: 2024,
    totalRaces: 12,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    description: "A modern classic designed by Hermann Tilke with input from drivers. The uphill run to Turn 1 creates spectacular starts, while the sequence through Turns 3-9 echoes Silverstone's Maggots/Becketts. The long back straight and stadium section at the end provide multiple overtaking zones.",
    altitude: 180,
    drsZones: 2,
    fastestLap: { time: "1:36.169", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    lapRecord: { time: "1:36.169", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    coordinates: { lat: 30.1328, lng: -97.6411 },
    type: "permanent",
  },
  "miami": {
    fullName: "Miami International Autodrome",
    country: "United States",
    countryCode: "USA",
    city: "Miami",
    length: 5.412,
    laps: 57,
    corners: 19,
    firstGP: 2022,
    lastGP: 2024,
    totalRaces: 3,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Miami_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Miami_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Miami_Circuit.png.transform/7col/image.png",
    description: "A purpose-built circuit around Hard Rock Stadium, featuring a marina section, fake harbor, and the iconic Turn 11-16 sequence under the grandstands. The track surface has been a talking point, while the Miami vice aesthetic brings a unique festival atmosphere to the calendar.",
    altitude: 0,
    drsZones: 3,
    fastestLap: { time: "1:29.708", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    lapRecord: { time: "1:29.708", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    coordinates: { lat: 25.9580, lng: -80.2389 },
    type: "street",
  },
  "las-vegas": {
    fullName: "Las Vegas Strip Circuit",
    country: "United States",
    countryCode: "USA",
    city: "Las Vegas",
    length: 6.120,
    laps: 50,
    corners: 17,
    firstGP: 2023,
    lastGP: 2024,
    totalRaces: 2,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Las_Vegas_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Las_Vegas_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Las_Vegas_Circuit.png.transform/7col/image.png",
    description: "Racing down the iconic Las Vegas Strip at night, this 6.1km street circuit passes casinos and landmarks at 350km/h. Three long straights and a tight final sector create a high-speed, low-downforce challenge. The Saturday night slot and cold temperatures add unique variables.",
    altitude: 620,
    drsZones: 3,
    fastestLap: { time: "1:34.876", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    lapRecord: { time: "1:34.876", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    coordinates: { lat: 36.1147, lng: -115.1728 },
    type: "street",
  },
  "qatar": {
    fullName: "Lusail International Circuit",
    country: "Qatar",
    countryCode: "QAT",
    city: "Lusail",
    length: 5.380,
    laps: 57,
    corners: 16,
    firstGP: 2021,
    lastGP: 2024,
    totalRaces: 3,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Qatar_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Qatar_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Qatar_Circuit.png.transform/7col/image.png",
    description: "A floodlit desert circuit originally built for MotoGP, Lusail features fast, flowing corners and one of the longest straights on the calendar. The abrasive surface and high-speed corners put immense stress on tyres, leading to mandated stint limits in 2023.",
    altitude: 10,
    drsZones: 1,
    fastestLap: { time: "1:23.196", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    lapRecord: { time: "1:23.196", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    coordinates: { lat: 25.4900, lng: 51.4542 },
    type: "permanent",
  },
  "jeddah": {
    fullName: "Jeddah Corniche Circuit",
    country: "Saudi Arabia",
    countryCode: "SAU",
    city: "Jeddah",
    length: 6.174,
    laps: 50,
    corners: 27,
    firstGP: 2021,
    lastGP: 2024,
    totalRaces: 4,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Saudi_Arabia_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Saudi_Arabia_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Saudi_Arabia_Circuit.png.transform/7col/image.png",
    description: "The fastest street circuit in F1 history, averaging over 250km/h. Winding along the Red Sea coast with 27 corners, most of which are high-speed sweeps, Jeddah demands total commitment. The narrow barriers leave no room for error, and the floodlit night setting is spectacular.",
    altitude: 0,
    drsZones: 3,
    fastestLap: { time: "1:30.734", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    lapRecord: { time: "1:30.734", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    coordinates: { lat: 21.6319, lng: 39.1044 },
    type: "street",
  },
  "zandvoort": {
    fullName: "Circuit Zandvoort",
    country: "Netherlands",
    countryCode: "NLD",
    city: "Zandvoort",
    length: 4.259,
    laps: 72,
    corners: 14,
    firstGP: 1952,
    lastGP: 2024,
    totalRaces: 33,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Netherlands_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Netherlands_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Netherlands_Circuit.png.transform/7col/image.png",
    description: "A historic seaside circuit returned to the calendar in 2021 after a 36-year absence. Banked corners like Hugenholtzbocht and Arie Luyendykbocht allow flat-out running, while the narrow layout and sand infiltration make it uniquely challenging. The 'Orange Army' creates an electric atmosphere.",
    altitude: 0,
    drsZones: 1,
    fastestLap: { time: "1:11.097", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    lapRecord: { time: "1:11.097", driver: "Lewis Hamilton", year: 2021, team: "Mercedes" },
    coordinates: { lat: 52.3889, lng: 4.5467 },
    type: "permanent",
  },
  "hungaroring": {
    fullName: "Hungaroring",
    country: "Hungary",
    countryCode: "HUN",
    city: "Budapest",
    length: 4.381,
    laps: 70,
    corners: 14,
    firstGP: 1986,
    lastGP: 2024,
    totalRaces: 38,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Hungary_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Hungary_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Hungary_Circuit.png.transform/7col/image.png",
    description: "Often called 'Monaco without walls', the Hungaroring is a tight, twisty circuit in a natural amphitheater. Low speeds and limited overtaking make qualifying crucial, while the dusty surface off the racing line penalizes mistakes. The summer heat adds physical demands.",
    altitude: 200,
    drsZones: 1,
    fastestLap: { time: "1:16.627", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    lapRecord: { time: "1:16.627", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    coordinates: { lat: 47.5829, lng: 19.2486 },
    type: "permanent",
  },
  "montreal": {
    fullName: "Circuit Gilles Villeneuve",
    country: "Canada",
    countryCode: "CAN",
    city: "Montreal",
    length: 4.361,
    laps: 70,
    corners: 14,
    firstGP: 1978,
    lastGP: 2024,
    totalRaces: 43,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Canada_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Canada_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Canada_Circuit.png.transform/7col/image.png",
    description: "Set on Île Notre-Dame in the St. Lawrence River, this semi-permanent circuit combines long straights with heavy braking zones. The Wall of Champions at the final chicane has claimed many victims. The circuit's island setting and enthusiastic Canadian crowds make it a fan favorite.",
    altitude: 30,
    drsZones: 2,
    fastestLap: { time: "1:13.078", driver: "Valtteri Bottas", year: 2019, team: "Mercedes" },
    lapRecord: { time: "1:13.078", driver: "Valtteri Bottas", year: 2019, team: "Mercedes" },
    coordinates: { lat: 45.5000, lng: -73.5528 },
    type: "road",
  },
  "barcelona": {
    fullName: "Circuit de Barcelona-Catalunya",
    country: "Spain",
    countryCode: "ESP",
    city: "Barcelona",
    length: 4.675,
    laps: 66,
    corners: 16,
    firstGP: 1991,
    lastGP: 2024,
    totalRaces: 34,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Spain_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Spain_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Spain_Circuit.png.transform/7col/image.png",
    description: "The traditional winter testing venue, Barcelona's Circuit de Barcelona-Catalunya is known by every team and driver. The mix of high and low-speed corners makes it a perfect all-rounder test. The 2023 removal of the final chicane restored the fast, flowing finish through Turns 13-14.",
    altitude: 150,
    drsZones: 2,
    fastestLap: { time: "1:15.584", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    lapRecord: { time: "1:15.584", driver: "Max Verstappen", year: 2023, team: "Red Bull Racing" },
    coordinates: { lat: 41.5700, lng: 2.2611 },
    type: "permanent",
  },
  "paul-ricard": {
    fullName: "Circuit Paul Ricard",
    country: "France",
    countryCode: "FRA",
    city: "Le Castellet",
    length: 5.842,
    laps: 53,
    corners: 15,
    firstGP: 1971,
    lastGP: 2022,
    totalRaces: 18,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/France_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/France_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/France_Circuit.png.transform/7col/image.png",
    description: "A modern test facility with countless layout variations, Paul Ricard returned to F1 in 2018. The distinctive blue and red runoff zones are a safety innovation, while the long Mistral Straight (often broken by a chicane) and the high-speed Signes corner test engine power and aero efficiency.",
    altitude: 400,
    drsZones: 2,
    fastestLap: { time: "1:32.740", driver: "Sebastian Vettel", year: 2019, team: "Ferrari" },
    lapRecord: { time: "1:32.740", driver: "Sebastian Vettel", year: 2019, team: "Ferrari" },
    coordinates: { lat: 43.2506, lng: 5.7917 },
    type: "permanent",
  },
  "nurburgring": {
    fullName: "Nürburgring GP-Strecke",
    country: "Germany",
    countryCode: "DEU",
    city: "Nürburg",
    length: 5.148,
    laps: 60,
    corners: 16,
    firstGP: 1984,
    lastGP: 2020,
    totalRaces: 28,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Eifel_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Eifel_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Eifel_Circuit.png.transform/7col/image.png",
    description: "The modern GP-Strecke replaced the legendary Nordschleife for F1. While lacking the 20km 'Green Hell's' romance, it's a technically demanding circuit with elevation changes and the famous Michael Schumacher S. The unpredictable Eifel weather often plays a decisive role.",
    altitude: 500,
    drsZones: 2,
    fastestLap: { time: "1:28.139", driver: "Max Verstappen", year: 2020, team: "Red Bull Racing" },
    lapRecord: { time: "1:28.139", driver: "Max Verstappen", year: 2020, team: "Red Bull Racing" },
    coordinates: { lat: 50.3356, lng: 6.9475 },
    type: "permanent",
  },
  "hockenheim": {
    fullName: "Hockenheimring",
    country: "Germany",
    countryCode: "DEU",
    city: "Hockenheim",
    length: 4.574,
    laps: 67,
    corners: 17,
    firstGP: 1970,
    lastGP: 2019,
    totalRaces: 37,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Germany_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Germany_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Germany_Circuit.png.transform/7col/image.png",
    description: "Once a high-speed blast through the forest, Hockenheim was shortened in 2002. The current layout retains the stadium section and the fast first sector, but the forest straights are gone. The circuit's absence from the calendar since 2019 leaves a gap in F1's German heritage.",
    altitude: 100,
    drsZones: 2,
    fastestLap: { time: "1:13.780", driver: "Kimi Räikkönen", year: 2004, team: "Ferrari" },
    lapRecord: { time: "1:13.780", driver: "Kimi Räikkönen", year: 2004, team: "Ferrari" },
    coordinates: { lat: 49.3278, lng: 8.5658 },
    type: "permanent",
  },
  "imola": {
    fullName: "Autodromo Internazionale Enzo e Dino Ferrari",
    country: "Italy",
    countryCode: "ITA",
    city: "Imola",
    length: 4.909,
    laps: 63,
    corners: 19,
    firstGP: 1980,
    lastGP: 2024,
    totalRaces: 30,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Emilia_Romagna_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Emilia_Romagna_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Emilia_Romagna_Circuit.png.transform/7col/image.png",
    description: "Imola returned in 2020 after a 14-year absence. The anti-clockwise circuit flows through the Parco delle Acque Minerali with iconic corners like Tamburello, Villeneuve, and the high-speed Rivazza. The tragic 1994 weekend changed F1 safety forever, and the circuit remains a solemn, challenging venue.",
    altitude: 50,
    drsZones: 1,
    fastestLap: { time: "1:15.484", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    lapRecord: { time: "1:15.484", driver: "Lewis Hamilton", year: 2020, team: "Mercedes" },
    coordinates: { lat: 44.3439, lng: 11.7167 },
    type: "permanent",
  },
  "sepang": {
    fullName: "Sepang International Circuit",
    country: "Malaysia",
    countryCode: "MYS",
    city: "Kuala Lumpur",
    length: 5.543,
    laps: 56,
    corners: 15,
    firstGP: 1999,
    lastGP: 2017,
    totalRaces: 19,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Malaysia_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Malaysia_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Malaysia_Circuit.png.transform/7col/image.png",
    description: "A Hermann Tilke masterpiece that set the template for modern circuits. Wide, flowing corners like Turns 5-6 and the long back straight created genuine racing. The tropical heat, humidity, and sudden downpours added unpredictability. Dropped after 2017 due to financial terms.",
    altitude: 50,
    drsZones: 2,
    fastestLap: { time: "1:34.080", driver: "Sebastian Vettel", year: 2017, team: "Ferrari" },
    lapRecord: { time: "1:34.080", driver: "Sebastian Vettel", year: 2017, team: "Ferrari" },
    coordinates: { lat: 2.7608, lng: 101.738 },
    type: "permanent",
  },
  "shanghai": {
    fullName: "Shanghai International Circuit",
    country: "China",
    countryCode: "CHN",
    city: "Shanghai",
    length: 5.451,
    laps: 56,
    corners: 16,
    firstGP: 2004,
    lastGP: 2024,
    totalRaces: 18,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/China_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/China_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/China_Circuit.png.transform/7col/image.png",
    description: "Shaped like the Chinese character 'shang' (上), Shanghai's snail-shell layout features the ever-tightening Turns 1-2-3 and the long back straight. The circuit's scale and unique geometry make it visually distinctive, while the variable spring weather adds complexity.",
    altitude: 10,
    drsZones: 2,
    fastestLap: { time: "1:32.238", driver: "Michael Schumacher", year: 2004, team: "Ferrari" },
    lapRecord: { time: "1:32.238", driver: "Michael Schumacher", year: 2004, team: "Ferrari" },
    coordinates: { lat: 31.3389, lng: 121.220 },
    type: "permanent",
  },
  "baku": {
    fullName: "Baku City Circuit",
    country: "Azerbaijan",
    countryCode: "AZE",
    city: "Baku",
    length: 6.003,
    laps: 51,
    corners: 20,
    firstGP: 2016,
    lastGP: 2024,
    totalRaces: 8,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Azerbaijan_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Azerbaijan_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Azerbaijan_Circuit.png.transform/7col/image.png",
    description: "The longest street circuit on the calendar combines a 2.2km flat-out blast along the Caspian Sea promenade with a tight, twisty castle section through the historic old town. The unique blend of Monza-style speed and Monaco-style precision produces chaotic, unpredictable races.",
    altitude: 0,
    drsZones: 2,
    fastestLap: { time: "1:43.009", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    lapRecord: { time: "1:43.009", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    coordinates: { lat: 40.3725, lng: 49.8533 },
    type: "street",
  },
  "singapore": {
    fullName: "Marina Bay Street Circuit",
    country: "Singapore",
    countryCode: "SGP",
    city: "Singapore",
    length: 4.940,
    laps: 62,
    corners: 23,
    firstGP: 2008,
    lastGP: 2024,
    totalRaces: 15,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Singapore_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Singapore_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Singapore_Circuit.png.transform/7col/image.png",
    description: "F1's original night race winds through the streets of Marina Bay with the iconic skyline as a backdrop. 23 corners, high humidity, and a bumpy surface make it the most physically demanding race of the year. The 2023 layout changes shortened the circuit and removed the chicane at Turn 10.",
    altitude: 0,
    drsZones: 3,
    fastestLap: { time: "1:34.486", driver: "Kevin Magnussen", year: 2024, team: "Haas" },
    lapRecord: { time: "1:34.486", driver: "Kevin Magnussen", year: 2024, team: "Haas" },
    coordinates: { lat: 1.2914, lng: 103.864 },
    type: "street",
  },
  "austin": {
    fullName: "Circuit of the Americas",
    country: "United States",
    countryCode: "USA",
    city: "Austin",
    length: 5.513,
    laps: 56,
    corners: 20,
    firstGP: 2012,
    lastGP: 2024,
    totalRaces: 12,
    mapUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    layoutUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    imageUrl: "https://media.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/United_States_Circuit.png.transform/7col/image.png",
    description: "A modern classic designed by Hermann Tilke with input from drivers. The uphill run to Turn 1 creates spectacular starts, while the sequence through Turns 3-9 echoes Silverstone's Maggots/Becketts. The long back straight and stadium section at the end provide multiple overtaking zones.",
    altitude: 180,
    drsZones: 2,
    fastestLap: { time: "1:36.169", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    lapRecord: { time: "1:36.169", driver: "Charles Leclerc", year: 2019, team: "Ferrari" },
    coordinates: { lat: 30.1328, lng: -97.6411 },
    type: "permanent",
  },
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function getCircuitKey(name: string): string {
  const nameMap: Record<string, string> = {
    "Monaco": "monaco",
    "Silverstone": "silverstone",
    "Spa-Francorchamps": "spa",
    "Spa": "spa",
    "Monza": "monza",
    "Suzuka": "suzuka",
    "Interlagos": "interlagos",
    "São Paulo": "interlagos",
    "Albert Park": "melbourne",
    "Melbourne": "melbourne",
    "Bahrain": "bahrain",
    "Sakhir": "bahrain",
    "Circuit of the Americas": "cota",
    "Austin": "cota",
    "Miami": "miami",
    "Las Vegas": "las-vegas",
    "Lusail": "qatar",
    "Qatar": "qatar",
    "Jeddah": "jeddah",
    "Zandvoort": "zandvoort",
    "Hungaroring": "hungaroring",
    "Budapest": "hungaroring",
    "Gilles Villeneuve": "montreal",
    "Montreal": "montreal",
    "Catalunya": "barcelona",
    "Barcelona": "barcelona",
    "Paul Ricard": "paul-ricard",
    "Le Castellet": "paul-ricard",
    "Nürburgring": "nurburgring",
    "Hockenheim": "hockenheim",
    "Imola": "imola",
    "Sepang": "sepang",
    "Shanghai": "shanghai",
    "Baku": "baku",
    "Marina Bay": "singapore",
    "Singapore": "singapore",
  };
  return nameMap[name] || slugify(name);
}

export async function getAllCircuits(season?: number): Promise<Circuit[]> {
  const circuits: Circuit[] = [];
  const seenIds = new Set<string>();

  if (season && season >= 2018) {
    const available = await checkOpenF1Available();
    if (available) {
      try {
        const meetings = await fetchMeetings(season);
        if (meetings && meetings.length > 0) {
          for (const meeting of meetings) {
            const key = getCircuitKey(meeting.circuit_short_name);
            if (seenIds.has(key)) continue;
            seenIds.add(key);

            const curated = CURATED_CIRCUITS[key];
            if (curated) {
              circuits.push({
                id: key,
                name: meeting.circuit_short_name,
                ...curated,
              });
            } else {
              // Fallback for circuits not in curated data
              circuits.push({
                id: key,
                name: meeting.circuit_short_name,
                fullName: meeting.circuit_short_name,
                country: meeting.country_name,
                countryCode: meeting.country_code,
                city: meeting.location || meeting.circuit_short_name,
                length: 0,
                laps: 0,
                corners: 0,
                firstGP: season,
                lastGP: season,
                totalRaces: 1,
                description: "",
                altitude: 0,
                drsZones: 0,
                coordinates: { lat: 0, lng: 0 },
                type: "permanent",
              });
            }
          }
        }
      } catch (error) {
        openf1Available = false;
        console.warn(`OpenF1 API failed for circuits season ${season}, using curated data:`, error);
        // Fall through to curated data
      }
    }
    // If OpenF1 unavailable, fall through to curated
  }

  // Add all curated circuits not already added
  for (const [key, data] of Object.entries(CURATED_CIRCUITS)) {
    if (seenIds.has(key)) continue;
    seenIds.add(key);
    circuits.push({
      id: key,
      name: data.fullName,
      ...data,
    });
  }

  return circuits.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCircuit(circuitId: string, season?: number): Promise<Circuit | null> {
  const circuits = await getAllCircuits(season);
  return circuits.find(c => c.id === circuitId) ?? null;
}

export async function getCircuitByName(name: string, season?: number): Promise<Circuit | null> {
  const circuits = await getAllCircuits(season);
  return circuits.find(c => c.name.toLowerCase() === name.toLowerCase()) ?? null;
}

export async function getCircuitSeasonStats(circuitId: string, season: number): Promise<CircuitSeasonStats | null> {
  const circuit = await getCircuit(circuitId, season);
  if (!circuit) return null;

  if (season >= 2018) {
    const available = await checkOpenF1Available();
    if (available) {
      try {
        const meetings = await fetchMeetings(season);
        if (!meetings || meetings.length === 0) {
          throw new Error("No meetings found");
        }
        const circuitMeetings = meetings.filter(m => getCircuitKey(m.circuit_short_name) === circuitId);
        if (circuitMeetings.length === 0) {
          throw new Error("No circuit meetings found");
        }

        const meeting = circuitMeetings[0];
        const sessions = await fetchSessionsByMeeting(meeting.meeting_key);
        const raceSession = sessions.find(s => s.session_type === "Race");
        if (!raceSession) {
          throw new Error("No race session found");
        }

        const results = await fetchSessionResults(raceSession.session_key);
        const winner = results.find(r => r.position === 1);

        const grid = await fetchStartingGrid(raceSession.session_key);
        const poleSitter = grid.find(g => g.position === 1);

        const fastestLap = await fetchFastestLap(raceSession.session_key);

        // Fetch driver info for winner, pole sitter, and fastest lap
        const sessionDrivers = await fetchDriversBySession(meeting.meeting_key);
        const driverMap = new Map(sessionDrivers.map(d => [d.driver_number, d]));

        return {
          circuitId,
          season,
          races: circuitMeetings.length,
          winner: winner ? {
            driver: (() => {
              const d = driverMap.get(winner.driver_number);
              return d ? `${d.first_name} ${d.last_name}` : `Driver ${winner.driver_number}`;
            })(),
            team: (() => {
              const d = driverMap.get(winner.driver_number);
              return d?.team_name || "Unknown";
            })(),
            time: String(winner.gap_to_leader || ""),
          } : undefined,
          polePosition: poleSitter ? {
            driver: (() => {
              const d = driverMap.get(poleSitter.driver_number);
              return d ? `${d.first_name} ${d.last_name}` : `Driver ${poleSitter.driver_number}`;
            })(),
            team: (() => {
              const d = driverMap.get(poleSitter.driver_number);
              return d?.team_name || "Unknown";
            })(),
            time: "",
          } : undefined,
          fastestLap: fastestLap ? {
            driver: (() => {
              const d = driverMap.get(fastestLap.driver_number);
              return d ? `${d.first_name} ${d.last_name}` : `Driver ${fastestLap.driver_number}`;
            })(),
            team: (() => {
              const d = driverMap.get(fastestLap.driver_number);
              return d?.team_name || "Unknown";
            })(),
            time: fastestLap.lap_duration ? `${(fastestLap.lap_duration / 1000).toFixed(3)}s` : "",
          } : undefined,
        };
      } catch (error) {
        openf1Available = false;
        console.warn(`OpenF1 API failed for circuit ${circuitId} season ${season}:`, error);
      }
    }
  }

  return {
    circuitId,
    season,
    races: 0,
  };
}

export async function getCircuitHistory(circuitId: string, maxYear = 2024): Promise<CircuitSeasonStats[]> {
  const circuit = await getCircuit(circuitId);
  if (!circuit) return [];

  const history: CircuitSeasonStats[] = [];

  for (let year = circuit.firstGP; year <= maxYear; year++) {
    const stats = await getCircuitSeasonStats(circuitId, year);
    if (stats && stats.races > 0) history.push(stats);
  }

  return history;
}

export async function getCircuitWinners(circuitId: string, maxYear = 2024): Promise<CircuitWinner[]> {
  const circuit = await getCircuit(circuitId);
  if (!circuit) return [];

  const winners: CircuitWinner[] = [];

  for (let year = circuit.firstGP; year <= maxYear; year++) {
    const stats = await getCircuitSeasonStats(circuitId, year);
    if (stats?.winner) {
      winners.push({
        season: year,
        driver: stats.winner.driver,
        team: stats.winner.team,
        time: stats.winner.time,
        laps: circuit.laps,
        grid: stats.polePosition ? 1 : 0,
      });
    }
  }

  return winners.reverse(); // Most recent first
}
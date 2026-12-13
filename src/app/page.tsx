import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HomeHero } from "./_components/HomeHero";
import { HomeSeasonStats } from "./_components/HomeSeasonStats";
import { HomeFeaturedTeams } from "./_components/HomeFeaturedTeams";
import { HomeChampionshipStandings } from "./_components/HomeChampionshipStandings";
import { HomeSelectedCircuits } from "./_components/HomeSelectedCircuits";
import { HomeEditorial } from "./_components/HomeEditorial";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Container";
import { getAllTeams } from "@/server/services/teams";
import { getChampionshipSeason, type ChampionshipStanding } from "@/server/services/championship";
import { getAllCircuits, type Circuit } from "@/server/services/circuits";
import { getRaceCalendar } from "@/server/services/races";

// Use ISR with 1 hour revalidation for dynamic data
export const revalidate = 3600;

// Use a constant for static generation - update when new season starts
const CURRENT_SEASON = 2024;

// Type for featured team component
interface FeaturedTeam {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  drivers: string[];
  stats: { titles: number; wins: number; podiums: number; poles: number };
}

// Type for championship standings component
interface DriverStanding {
  position: number;
  name: string;
  teamName: string;
  teamColour: string;
  points: number;
  driverNumber: number;
  nationality: string;
}

// Type for selected circuits component
interface CircuitInfo {
  id: string;
  name: string;
  circuit_short_name: string;
  country_name: string;
  country_code: string;
  location: string;
  characteristics: {
    length: number;
    turns: number;
  };
}

async function getHomepageData() {
  const [teams, championship, circuits, calendar] = await Promise.all([
    getAllTeams(CURRENT_SEASON),
    getChampionshipSeason(CURRENT_SEASON),
    getAllCircuits(),
    getRaceCalendar(CURRENT_SEASON),
  ]);

  const featuredTeamSlugs = ["mercedes", "red-bull-racing", "ferrari", "mclaren"];
  const featuredTeamsData = teams.filter(t => featuredTeamSlugs.includes(t.id)).slice(0, 4);

  // Transform teams to match component props
  const featuredTeams: FeaturedTeam[] = featuredTeamsData.map(t => ({
    id: t.id,
    name: t.name,
    fullName: t.fullName,
    colour: t.colour,
    drivers: t.currentDriverNumbers.length > 0 ? [`Driver #${t.currentDriverNumbers[0]}`, `Driver #${t.currentDriverNumbers[1]}`] : ["TBA", "TBA"],
    stats: {
      titles: t.championships,
      wins: t.wins,
      podiums: t.podiums,
      poles: t.poles,
    },
  }));

  // Transform championship standings
  const driversStandings: DriverStanding[] = (championship?.driversStandings.slice(0, 5) || []).map(d => ({
    position: d.position,
    name: d.name,
    teamName: d.teamName || "Unknown",
    teamColour: d.teamColour || "#666666",
    points: d.points,
    driverNumber: d.driverNumber || 0,
    nationality: d.nationality || "XXX",
  }));

  // Transform circuits
  const selectedCircuits: CircuitInfo[] = circuits
    .filter(c => ["Bahrain", "Jeddah", "Melbourne", "Suzuka", "Austin", "Sao Paulo"].includes(c.name))
    .slice(0, 6)
    .map(c => ({
      id: c.id,
      name: c.name,
      circuit_short_name: c.name,
      country_name: c.country,
      country_code: c.countryCode,
      location: c.city,
      characteristics: {
        length: c.length,
        turns: c.corners,
      },
    }));

  const seasonStats = [
    { value: teams.length, label: "Teams", prefix: "", suffix: "" },
    { value: championship?.driversStandings.length || 20, label: "Drivers", prefix: "", suffix: "" },
    { value: calendar.length, label: "Races", prefix: "", suffix: "" },
    { value: new Set(championship?.driversStandings.map(d => d.teamId).filter(Boolean)).size || 7, label: "Champions", prefix: "", suffix: "" },
  ];

  return {
    seasonStats,
    featuredTeams,
    driversStandings,
    selectedCircuits,
    season: CURRENT_SEASON,
    totalRaces: calendar.length,
  };
}

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          <HomeHero />

          <Section paddingY="lg" background="surface">
            <Container size="xl">
            <HomeSeasonStats stats={data.seasonStats} />
          </Container>
        </Section>

        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <HomeFeaturedTeams teams={data.featuredTeams} />
          </Container>
        </Section>

        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <HomeChampionshipStandings
              standings={data.driversStandings}
              season={data.season}
            />
          </Container>
        </Section>

        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <HomeSelectedCircuits circuits={data.selectedCircuits} />
          </Container>
        </Section>

        <Section paddingY="xl" background="gradient">
          <Container size="xl">
            <HomeEditorial />
          </Container>
        </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
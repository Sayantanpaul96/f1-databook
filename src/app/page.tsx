"use client";

import { useEffect, useState } from "react";
import { HomeHero } from "./_components/HomeHero";
import { HomeSeasonStats } from "./_components/HomeSeasonStats";
import { HomeFeaturedTeams } from "./_components/HomeFeaturedTeams";
import { HomeChampionshipStandings } from "./_components/HomeChampionshipStandings";
import { HomeSelectedCircuits } from "./_components/HomeSelectedCircuits";
import { HomeNextRace } from "./_components/HomeNextRace";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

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
  driver: {
    id: string;
    firstName: string;
    lastName: string;
    number: number;
    team: { id: string; name: string; colour: string };
    nationality: string;
  };
  points: number;
  wins: number;
}

// Type for selected circuits component
interface CircuitInfo {
  id: string;
  name: string;
  circuitShortName: string;
  country: string;
  countryCode: string;
  location: string;
  characteristics: {
    length: number;
    turns: number;
  };
  type: "permanent" | "street" | "road";
}

// Type for next race component
interface Session {
  name: string;
  date: string;
  time: string;
  type: "practice" | "qualifying" | "sprint" | "race";
}

interface NextRaceData {
  id: string;
  name: string;
  circuit: {
    name: string;
    location: string;
    countryCode: string;
    characteristics: { length: number; turns: number };
    image?: string;
  };
  date: string;
  time: string;
  sessions: Session[];
}

interface HomepageData {
  seasonStats: { value: number; label: string; prefix?: string; suffix?: string }[];
  featuredTeams: FeaturedTeam[];
  driversStandings: DriverStanding[];
  selectedCircuits: CircuitInfo[];
  nextRace: NextRaceData | null;
  season: number;
  totalRaces: number;
}

function StatSkeleton() {
  return (
    <div className="p-6 bg-surface rounded-2xl border border-border/50 animate-pulse">
      <div className="h-8 w-1/3 bg-border/50 rounded mb-2" />
      <div className="h-10 w-1/2 bg-border/50 rounded" />
    </div>
  );
}

function FeaturedTeamSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border/50 p-6 animate-pulse">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-border/50" />
        <div className="flex-1">
          <div className="h-4 w-3/4 bg-border/50 rounded mb-2" />
          <div className="h-3 w-1/2 bg-border/50 rounded" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full bg-border/50 rounded" />
        <div className="h-4 w-2/3 bg-border/50 rounded" />
        <div className="h-4 w-1/2 bg-border/50 rounded" />
      </div>
    </div>
  );
}

function StandingSkeleton() {
  return (
    <div className="p-4 bg-surface rounded-xl border border-border/50 animate-pulse">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-xl bg-border/50" />
        <div className="flex-1">
          <div className="h-4 w-1/2 bg-border/50 rounded" />
          <div className="h-3 w-1/3 bg-border/50 rounded" />
        </div>
      </div>
      <div className="h-4 w-20 bg-border/50 rounded text-right" />
    </div>
  );
}

function CircuitSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border/50 overflow-hidden animate-pulse">
      <div className="aspect-video bg-gradient-to-br from-border/50 to-border/20" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-3/4 bg-border/50 rounded" />
        <div className="h-4 w-1/2 bg-border/50 rounded" />
        <div className="h-4 w-1/3 bg-border/50 rounded" />
      </div>
    </div>
  );
}

function NextRaceSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
      <div className="bg-surface rounded-2xl border border-border/50 p-6">
        <div className="h-8 w-1/3 bg-border/50 rounded mb-4 mx-auto" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-border/50 rounded" />
          <div className="h-4 w-2/3 bg-border/50 rounded" />
          <div className="h-4 w-1/2 bg-border/50 rounded" />
        </div>
      </div>
      <div className="lg:col-span-2 bg-surface rounded-2xl border border-border/50 overflow-hidden">
        <div className="aspect-[16/9] bg-gradient-to-br from-border/50 to-border/20" />
        <div className="p-6 space-y-3 border-t border-border/50">
          <div className="flex gap-3">
            <div className="h-8 w-24 bg-border/50 rounded" />
            <div className="h-8 w-24 bg-border/50 rounded" />
            <div className="h-8 w-24 bg-border/50 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [data, setData] = useState<HomepageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHomepageData() {
      setLoading(true);
      setError(null);
      try {
        const [teamsRes, championshipRes, circuitsRes, calendarRes] = await Promise.all([
          fetch("/api/teams?action=all&season=2024"),
          fetch("/api/championship?action=season&year=2024"),
          fetch("/api/circuits?action=all"),
          fetch("/api/races?action=calendar&year=2024"),
        ]);

        if (!teamsRes.ok) throw new Error("Failed to fetch teams");
        if (!championshipRes.ok) throw new Error("Failed to fetch championship");
        if (!circuitsRes.ok) throw new Error("Failed to fetch circuits");
        if (!calendarRes.ok) throw new Error("Failed to fetch calendar");

        const teams = await teamsRes.json();
        const championship = await championshipRes.json();
        const circuits = await circuitsRes.json();
        const calendar = await calendarRes.json();

        const featuredTeamSlugs = ["mercedes", "red-bull-racing", "ferrari", "mclaren"];
        const featuredTeamsData = teams.filter((t: any) => featuredTeamSlugs.includes(t.id)).slice(0, 4);

        // Transform teams to match component props
        const featuredTeams: FeaturedTeam[] = featuredTeamsData.map((t: any) => ({
          id: t.id,
          name: t.name,
          fullName: t.full_name,
          colour: t.colour,
          drivers: t.current_driver_numbers?.length > 0 ? [`#${t.current_driver_numbers[0]}`, `#${t.current_driver_numbers[1]}`] : ["TBA", "TBA"],
          stats: {
            titles: t.championships,
            wins: t.wins,
            podiums: t.podiums,
            poles: t.poles,
          },
        }));

        // Transform championship standings
        const driversStandings: DriverStanding[] = (championship?.driversStandings?.slice(0, 5) || []).map((d: any) => ({
          position: d.position,
          driver: {
            id: d.id,
            firstName: d.firstName || d.name?.split(" ")[0] || "",
            lastName: d.lastName || d.name?.split(" ").slice(1).join(" ") || "",
            number: d.driverNumber || 0,
            team: { id: d.teamId, name: d.teamName || "Unknown", colour: d.teamColour || "#666666" },
            nationality: d.nationality || "XXX",
          },
          points: d.points,
          wins: d.wins,
        }));

        // Transform circuits
        const circuitTypeMap: Record<string, "permanent" | "street" | "road"> = {
          "Bahrain International Circuit": "permanent",
          "Jeddah Corniche Circuit": "street",
          "Albert Park Grand Prix Circuit": "street",
          "Suzuka International Racing Course": "permanent",
          "Circuit of the Americas": "permanent",
          "Interlagos": "permanent",
          "Monaco": "street",
          "Silverstone": "permanent",
          "Spa-Francorchamps": "permanent",
          "Monza": "permanent",
        };

        const selectedCircuits: CircuitInfo[] = circuits
          .filter((c: any) => ["Bahrain International Circuit", "Jeddah Corniche Circuit", "Albert Park Grand Prix Circuit", "Suzuka International Racing Course", "Circuit of the Americas", "Interlagos"].includes(c.name))
          .slice(0, 6)
          .map((c: any) => ({
            id: c.id,
            name: c.name,
            circuitShortName: c.name.split(" ").slice(-1)[0] || c.name,
            country: c.country,
            countryCode: c.countryCode,
            location: c.city,
            characteristics: {
              length: c.length,
              turns: c.corners,
            },
            type: circuitTypeMap[c.name] || "permanent",
          }));

        // Find next upcoming race
        const now = new Date();
        const upcomingRaces = calendar
          .map((race: any) => ({
            ...race,
            dateTime: new Date(`${race.date}T${race.time}`),
          }))
          .filter((race: any) => race.dateTime > now)
          .sort((a: any, b: any) => a.dateTime.getTime() - b.dateTime.getTime());

        let nextRace: NextRaceData | null = null;
        if (upcomingRaces.length > 0) {
          const race = upcomingRaces[0];
          const circuitData = circuits.find((c: any) => c.id === race.circuitId);

          // Get sessions for this race
          const sessions: Session[] = [
            { name: "FP1", date: race.fp1_date, time: race.fp1_time, type: "practice" as const },
            { name: "FP2", date: race.fp2_date, time: race.fp2_time, type: "practice" as const },
            { name: "FP3", date: race.fp3_date, time: race.fp3_time, type: "practice" as const },
            { name: "Qualifying", date: race.quali_date, time: race.quali_time, type: "qualifying" as const },
            { name: "Sprint", date: race.sprint_date, time: race.sprint_time, type: "sprint" as const },
            { name: "Race", date: race.date, time: race.time, type: "race" as const },
          ].filter(s => s.date && s.time);

          nextRace = {
            id: race.id,
            name: race.name,
            circuit: {
              name: circuitData?.name || race.circuitName,
              location: circuitData?.city || race.location,
              countryCode: circuitData?.countryCode || race.countryCode,
              characteristics: {
                length: circuitData?.length || 0,
                turns: circuitData?.corners || 0,
              },
              image: circuitData?.image,
            },
            date: race.date,
            time: race.time,
            sessions,
          };
        }

        const seasonStats = [
          { value: teams.length, label: "Teams", prefix: "", suffix: "" },
          { value: championship?.driversStandings?.length || 20, label: "Drivers", prefix: "", suffix: "" },
          { value: calendar.length, label: "Races", prefix: "", suffix: "" },
          { value: new Set(championship?.driversStandings?.map((d: any) => d.teamId).filter(Boolean)).size || 7, label: "Constructors", prefix: "", suffix: "" },
        ];

        setData({
          seasonStats,
          featuredTeams,
          driversStandings,
          selectedCircuits,
          nextRace,
          season: 2024,
          totalRaces: calendar.length,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchHomepageData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main id="main-content" className="flex-1 pt-16">
          <Container size="2xl">
            <div className="animate-pulse space-y-12">
              <div className="h-48 bg-surface/50 rounded-2xl" />
              <Section paddingY="lg" background="surface">
                <Container size="2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <StatSkeleton key={i} />
                    ))}
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="default">
                <Container size="2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <FeaturedTeamSkeleton key={i} />
                    ))}
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="surface">
                <Container size="2xl">
                  <div className="h-8 w-48 bg-border/50 rounded mb-6 mx-auto animate-pulse" />
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StandingSkeleton key={i} />
                    ))}
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="default">
                <Container size="2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <CircuitSkeleton key={i} />
                    ))}
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="gradient">
                <Container size="2xl">
                  <NextRaceSkeleton />
                </Container>
              </Section>
            </div>
          </Container>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <main id="main-content" className="flex-1 pt-16">
          <Container size="2xl">
            <div className="text-center py-20 text-muted-foreground">
              <p>Error loading homepage data: {error}</p>
            </div>
          </Container>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main id="main-content" className="flex-1 pt-16">
        <Container size="2xl">
          <HomeHero />

          <Section paddingY="lg" background="surface">
            <Container size="2xl">
              <HomeSeasonStats stats={data.seasonStats} />
            </Container>
          </Section>

          <Section paddingY="xl" background="default">
            <Container size="2xl">
              <HomeFeaturedTeams teams={data.featuredTeams} />
            </Container>
          </Section>

          <Section paddingY="xl" background="surface">
            <Container size="2xl">
              <HomeChampionshipStandings
                standings={data.driversStandings}
              />
            </Container>
          </Section>

          <Section paddingY="xl" background="default">
            <Container size="2xl">
              <HomeSelectedCircuits circuits={data.selectedCircuits} />
            </Container>
          </Section>

          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <HomeNextRace race={data.nextRace} />
            </Container>
          </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
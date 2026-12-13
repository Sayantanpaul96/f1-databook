import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChampionshipSeason, type ChampionshipSeason, type ChampionshipStanding } from "@/server/services/championship";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;

// Years that have static pages generated (matches generateStaticParams)
const STATIC_SEASONS = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010];

interface ChampionshipSeasonPageProps {
  params: Promise<{ year: string }>;
}

export async function generateStaticParams() {
  // Only generate static pages for recent seasons (2018+) + a few key historical years
  // Pre-2018 uses curated data which doesn't need API calls
  return [
    { year: "2024" },
    { year: "2023" },
    { year: "2022" },
    { year: "2021" },
    { year: "2020" },
    { year: "2019" },
    { year: "2018" },
    { year: "2017" },
    { year: "2016" },
    { year: "2015" },
    { year: "2014" },
    { year: "2013" },
    { year: "2012" },
    { year: "2011" },
    { year: "2010" },
  ];
}

async function getChampionshipData(year: number) {
  const season = await getChampionshipSeason(year, 2024, { retries: 0 });
  return { season };
}

export async function generateMetadata({ params }: ChampionshipSeasonPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    return { title: "Championship Not Found - Formula 1" };
  }

  return {
    title: `${year} Formula 1 Championship Standings | Formula 1`,
    description: `Complete ${year} Formula 1 Drivers' and Constructors' championship standings. Final points, wins, podiums, and race-by-race results.`,
  };
}

export default async function ChampionshipSeasonPage({ params }: ChampionshipSeasonPageProps) {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    notFound();
  }

  const { season } = await getChampionshipData(year);

  if (!season) {
    notFound();
  }

  // TypeScript knows season is not null after the check above
  const validSeason: ChampionshipSeason = season;

  // Compute prev/next from static seasons array (no API call needed)
  const currentIndex = STATIC_SEASONS.indexOf(year);
  const prevYear = STATIC_SEASONS[currentIndex - 1];
  const nextYear = STATIC_SEASONS[currentIndex + 1];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Championship Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
                  Formula 1 World Championship
                </p>
                <h1 className="text-display-lg font-heading font-black tracking-tight text-foreground mb-4">
                  {year} Season
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  {validSeason.races} races • {validSeason.driversStandings.length} drivers • {validSeason.constructorsStandings.length} teams
                </p>
              </div>
              <div className="flex items-center gap-4">
                {prevYear && (
                  <a
                    href={`/championship/${prevYear}`}
                    className="px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                  >
                    ← {prevYear}
                  </a>
                )}
                {nextYear && (
                  <a
                    href={`/championship/${nextYear}`}
                    className="px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent/90 transition-all"
                  >
                    {nextYear} →
                  </a>
                )}
              </div>
            </div>
          </Container>
        </Section>

        {/* Champions Summary */}
        <Section paddingY="lg" background="default">
          <Container size="2xl">
            <div className="grid md:grid-cols-2 gap-8 mb-16">
              {/* Drivers Champion */}
              <div className="p-8 bg-surface rounded-2xl border border-border/50 relative overflow-hidden group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-32 h-32 bg-yellow-400/10 rounded-full flex items-center justify-center">
                    <span className="text-4xl font-heading font-black text-yellow-400">1</span>
                  </div>
                </div>
                <div className="relative z-10">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Drivers' Champion
                  </p>
                  <h2 className="text-4xl font-heading font-bold text-foreground mb-2">
                    {validSeason.driversChampion.name}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-6">{validSeason.driversChampion.team}</p>
                  <div className="flex flex-wrap gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-bold text-foreground">{validSeason.driversChampion.wins} Wins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-bold text-foreground">{validSeason.driversChampion.points} Points</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Constructors Champion */}
              <div className="p-8 bg-surface rounded-2xl border border-border/50 relative overflow-hidden group">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-32 h-32 text-accent/10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="relative z-10">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Constructors' Champion
                  </p>
                  <h2 className="text-4xl font-heading font-bold text-foreground mb-2">
                    {validSeason.constructorsChampion.name}
                  </h2>
                  <div className="flex flex-wrap gap-6 text-sm mt-6">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-bold text-foreground">{validSeason.constructorsChampion.wins} Wins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="font-bold text-foreground">{validSeason.constructorsChampion.points} Points</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Standings Tabs */}
            <div className="space-y-8">
              {/* Drivers Standings */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-display-sm font-heading font-bold text-foreground">
                    Drivers' Championship Standings
                  </h2>
                </div>
                <StandingsTable
                  standings={validSeason.driversStandings}
                  type="drivers"
                  champion={validSeason.driversChampion}
                />
              </div>

              {/* Constructors Standings */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-display-sm font-heading font-bold text-foreground">
                    Constructors' Championship Standings
                  </h2>
                </div>
                <StandingsTable
                  standings={validSeason.constructorsStandings}
                  type="constructors"
                  champion={validSeason.constructorsChampion}
                />
              </div>

              {/* Race Calendar */}
              <div>
                <h2 className="text-display-sm font-heading font-bold text-foreground mb-6">
                  Race Calendar & Winners
                </h2>
                <RaceCalendarTable calendar={validSeason.calendar} />
              </div>
            </div>
          </Container>
        </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

function StandingsTable({
  standings,
  type,
  champion
}: {
  standings: ChampionshipStanding[];
  type: "drivers" | "constructors";
  champion: { name: string; points: number; wins: number; team?: string; driverId?: string; teamId?: string };
}) {
  if (standings.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Standings data not available for this season.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border/50 bg-surface/50">
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pos</th>
            {type === "drivers" ? (
              <>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Team</th>
              </>
            ) : (
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Team</th>
            )}
            <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Wins</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Podiums</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Poles</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">FL</th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">DNFs</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Points</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/30">
          {standings.map((standing) => {
            const isChampion = standing.position === 1;
            return (
              <tr
                key={type === "drivers" ? standing.driverId : standing.teamId}
                className={`${isChampion ? "bg-yellow-400/5" : ""} hover:bg-surface/50 transition-colors`}
              >
                <td className="px-4 py-3 font-mono font-bold text-lg">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-heading ${
                    standing.position === 1 ? "text-yellow-400 bg-yellow-400/20" :
                    standing.position === 2 ? "text-gray-300 bg-gray-300/20" :
                    standing.position === 3 ? "text-amber-700 bg-amber-700/20" :
                    standing.position <= 10 ? "text-green-400 bg-green-400/20" :
                    "text-muted-foreground"
                  }`}>
                    {standing.position}
                  </span>
                </td>
                {type === "drivers" ? (
                  <>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {standing.nationality && (
                          <span className="text-lg">{getFlagEmoji(standing.nationality)}</span>
                        )}
                        <div>
                          <p className="font-medium text-foreground">{standing.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{standing.driverNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {standing.teamColour && (
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: standing.teamColour }} />
                        )}
                        <span className="font-medium text-foreground">{standing.teamName}</span>
                      </div>
                    </td>
                  </>
                ) : (
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {standing.teamColour && (
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: standing.teamColour }} />
                      )}
                      <span className="font-medium text-foreground">{standing.name}</span>
                    </div>
                  </td>
                )}
                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">{standing.wins}</td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">{standing.podiums}</td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">{standing.poles}</td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">{standing.fastestLaps}</td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">{standing.dnfs}</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-xl text-accent">{standing.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RaceCalendarTable({ calendar }: { calendar: ChampionshipSeason["calendar"] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border/50 bg-surface/50">
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Round</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Grand Prix</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Circuit</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Winner</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Team</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/30">
          {calendar.map((race) => (
            <tr key={race.round} className="hover:bg-surface/50 transition-colors">
              <td className="px-4 py-3 font-mono font-bold text-lg text-muted-foreground">{race.round}</td>
              <td className="px-4 py-3 font-medium text-foreground">{race.country} Grand Prix</td>
              <td className="px-4 py-3 text-muted-foreground">{race.circuit}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {new Date(race.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </td>
              <td className="px-4 py-3 font-medium text-foreground">{race.winner.driver || "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{race.winner.team || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
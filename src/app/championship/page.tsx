import { Metadata } from "next";
import { getChampionshipSeason, getChampionshipStats, CURATED_CHAMPIONS } from "@/server/services/championship";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;

// Only fetch 2024 from OpenF1, use curated data for 2018-2023
const RECENT_SEASONS = [2024, 2023, 2022, 2021, 2020, 2019, 2018];

async function getChampionshipData() {
  const stats = await getChampionshipStats();

  // Fetch only 2024 from OpenF1 (current season), use curated data for others
  const recentSeasonsData = await Promise.all(
    RECENT_SEASONS.map(async (year) => {
      if (year === 2024) {
        return getChampionshipSeason(year);
      }
      // Use curated data for historical seasons (no API calls)
      const curated = CURATED_CHAMPIONS[year];
      if (!curated) return null;

      // Build minimal season data from curated info
      return {
        year,
        driversChampion: {
          driverId: curated.drivers.id,
          name: curated.drivers.name,
          points: curated.drivers.points,
          wins: curated.drivers.wins,
          team: curated.drivers.team,
        },
        constructorsChampion: {
          teamId: curated.constructors.id,
          name: curated.constructors.name,
          points: curated.constructors.points,
          wins: curated.constructors.wins,
        },
        driversStandings: [],
        constructorsStandings: [],
        races: 0,
        calendar: [],
      };
    })
  );

  const recentSeasons = recentSeasonsData.filter((s): s is NonNullable<typeof s> => s !== null);

  return { recentSeasons, stats, allSeasons: 75 }; // 1950-2024 = 75 seasons
}

export const metadata: Metadata = {
  title: "Championships - Formula 1",
  description: "Complete Formula 1 championship history. Drivers' and Constructors' champions, standings, and records from every season.",
};

export default async function ChampionshipPage() {
  const { recentSeasons, stats, allSeasons } = await getChampionshipData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Championship Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="xl">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                Formula 1 Championships
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Complete history of Formula 1 World Champions. Explore every Drivers' and Constructors'
                championship from 1950 to present, with standings, statistics, and records.
              </p>
            </div>
          </Container>
        </Section>

        {/* Championship Stats */}
        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              <StatCard
                label="Total Seasons"
                value={stats.totalSeasons}
                icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              />
              <StatCard
                label="Most Drivers' Titles"
                value={`${stats.mostDriversTitles.driver} (${stats.mostDriversTitles.count})`}
                icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
              />
              <StatCard
                label="Most Constructors' Titles"
                value={`${stats.mostConstructorsTitles.team} (${stats.mostConstructorsTitles.count})`}
                icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
              />
              <StatCard
                label="Most Wins in a Season"
                value={`${stats.mostWinsSeason.driver} - ${stats.mostWinsSeason.wins} wins (${stats.mostWinsSeason.year})`}
                icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
              />
            </div>

            {/* Recent Seasons */}
            <div className="space-y-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-display-sm font-heading font-bold text-foreground">
                  Recent Champions
                </h2>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentSeasons.map((season) => (
                  <SeasonChampionCard key={season.year} season={season} />
                ))}
              </div>

              {/* All Seasons Links */}
              <div className="mt-16">
                <h3 className="text-display-sm font-heading font-bold text-foreground mb-8 text-center">
                  All Seasons
                </h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {Array.from({ length: allSeasons }, (_, i) => 2024 - i).map((year) => (
                    <a
                      key={year}
                      href={`/championship/${year}`}
                      className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                    >
                      {year}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </Section>

        {/* Records Section */}
        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <h2 className="text-display-sm font-heading font-bold text-foreground mb-8 text-center">
              Championship Records
            </h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <RecordCard
                label="Most Points in a Season"
                value={`${stats.mostPointsSeason.driver} - ${stats.mostPointsSeason.points} pts (${stats.mostPointsSeason.year})`}
              />
              <RecordCard
                label="Most Drivers' Titles"
                value={`${stats.mostDriversTitles.driver} - ${stats.mostDriversTitles.count} titles`}
              />
              <RecordCard
                label="Most Constructors' Titles"
                value={`${stats.mostConstructorsTitles.team} - ${stats.mostConstructorsTitles.count} titles`}
              />
              <RecordCard
                label="Most Wins in a Season"
                value={`${stats.mostWinsSeason.driver} - ${stats.mostWinsSeason.wins} wins (${stats.mostWinsSeason.year})`}
              />
            </div>
          </Container>
        </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="p-6 bg-surface rounded-2xl border border-border/50 transition-all hover:border-accent/50 hover:shadow-xl">
      <div className="flex items-center gap-4 mb-3">
        <div className="p-3 bg-accent/20 rounded-xl text-accent">
          {icon}
        </div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
      <p className="text-xl font-heading font-bold text-foreground">{value}</p>
    </div>
  );
}

type ChampionshipSeasonData = NonNullable<Awaited<ReturnType<typeof getChampionshipSeason>>>;

function SeasonChampionCard({ season }: { season: ChampionshipSeasonData }) {
  return (
    <a
      href={`/championship/${season.year}`}
      className="group p-6 bg-surface rounded-2xl border border-border/50 transition-all hover:border-accent/50 hover:shadow-xl hover:-translate-y-1"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-accent">Round {season.races} • {season.year}</span>
        <span className="text-xs font-bold text-accent/80 bg-accent/20 px-3 py-1 rounded-full">
          {season.driversChampion.wins} Wins
        </span>
      </div>
      <p className="text-display-sm font-heading font-black text-foreground mb-2 group-hover:text-accent transition-colors">
        {season.year}
      </p>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between p-3 bg-background rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400/20 flex items-center justify-center">
              <span className="text-lg font-heading font-black text-yellow-400">1</span>
            </div>
            <div>
              <p className="font-medium text-foreground">{season.driversChampion.name}</p>
              <p className="text-sm text-muted-foreground">{season.driversChampion.team}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono font-bold text-accent">{season.driversChampion.points} pts</p>
            <p className="text-xs text-muted-foreground">{season.driversChampion.wins} wins</p>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-background rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-foreground">{season.constructorsChampion.name}</p>
              <p className="text-sm text-muted-foreground">Constructors' Champion</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono font-bold text-accent">{season.constructorsChampion.points} pts</p>
            <p className="text-xs text-muted-foreground">{season.constructorsChampion.wins} wins</p>
          </div>
        </div>
      </div>
    </a>
  );
}

function RecordCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-6 bg-background rounded-2xl border border-border/50">
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <p className="font-medium text-foreground">{value}</p>
    </div>
  );
}
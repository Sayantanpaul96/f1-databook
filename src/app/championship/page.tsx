"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

interface ChampionshipSeason {
  year: number;
  driversChampion: {
    driverId: string;
    name: string;
    points: number;
    wins: number;
    team: string;
  };
  constructorsChampion: {
    teamId: string;
    name: string;
    points: number;
    wins: number;
  };
  driversStandings: unknown[];
  constructorsStandings: unknown[];
  races: number;
  calendar: unknown[];
}

interface ChampionshipStats {
  totalSeasons: number;
  mostDriversTitles: { driver: string; count: number };
  mostConstructorsTitles: { team: string; count: number };
  mostWinsSeason: { driver: string; wins: number; year: number };
  mostPointsSeason: { driver: string; points: number; year: number };
}

interface SeasonData {
  recentSeasons: ChampionshipSeason[];
  stats: ChampionshipStats;
  allSeasons: number;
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

function RecordCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-6 bg-background rounded-2xl border border-border/50">
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <p className="font-medium text-foreground">{value}</p>
    </div>
  );
}

function SeasonChampionCard({ season }: { season: ChampionshipSeason }) {
  return (
    <Link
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
    </Link>
  );
}

function StatSkeleton() {
  return (
    <div className="p-6 bg-surface rounded-2xl border border-border/50 animate-pulse">
      <div className="flex items-center gap-4 mb-3">
        <div className="p-3 bg-border/50 rounded-xl" />
        <div className="h-4 w-1/3 bg-border/50 rounded" />
      </div>
      <div className="h-6 w-1/2 bg-border/50 rounded" />
    </div>
  );
}

function ChampionSkeleton() {
  return (
    <div className="p-6 bg-surface rounded-2xl border border-border/50 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 w-24 bg-border/50 rounded" />
        <div className="h-6 w-20 bg-border/50 rounded" />
      </div>
      <div className="h-8 w-32 bg-border/50 rounded mb-4" />
      <div className="space-y-3">
        <div className="h-12 bg-border/50 rounded" />
        <div className="h-12 bg-border/50 rounded" />
      </div>
    </div>
  );
}

function ChampionshipPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [data, setData] = useState<SeasonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchChampionshipData() {
      setLoading(true);
      setError(null);
      try {
        // Fetch stats and seasons in parallel
        const [statsRes, seasonRes] = await Promise.all([
          fetch("/api/championship?action=stats"),
          fetch(`/api/championship?action=season&year=${season}`),
        ]);

        if (!statsRes.ok) throw new Error("Failed to fetch championship stats");
        if (!seasonRes.ok) throw new Error("Failed to fetch championship season");

        const stats = await statsRes.json();
        const championshipSeason = await seasonRes.json();

        // For recent seasons, we'll just show the current season for now
        // In a more complete implementation, we could fetch multiple seasons
        const recentSeasons = championshipSeason ? [championshipSeason] : [];

        setData({
          recentSeasons,
          stats,
          allSeasons: 75, // 1950-2024 = 75 seasons
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchChampionshipData();
  }, [season]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" background="gradient">
              <Container size="2xl">
                <div className="text-center max-w-3xl mx-auto">
                  <div className="h-12 w-3/4 bg-border/50 rounded mx-auto mb-6 animate-pulse" />
                  <div className="h-6 w-1/2 bg-border/50 rounded mx-auto animate-pulse" />
                </div>
              </Container>
            </Section>

            <Section paddingY="xl" background="default">
              <Container size="2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <StatSkeleton key={i} />
                  ))}
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <ChampionSkeleton key={i} />
                  ))}
                </div>
              </Container>
            </Section>
          </Container>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" background="default">
              <Container size="2xl">
                <div className="text-center py-20 text-muted-foreground">
                  <p>Error loading championship data: {error}</p>
                </div>
              </Container>
            </Section>
          </Container>
        </main>
        <Footer />
      </div>
    );
  }

  const { recentSeasons, stats, allSeasons } = data;

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Championship Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                  Formula 1 Championships
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Complete history of Formula 1 World Champions. Explore every Drivers' and Constructors'
                  championship from 1950 to present, with standings, statistics, and records.
                  <br />Currently viewing: <strong className="text-foreground">{season} Season</strong>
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
                  {recentSeasons.map((seasonData) => (
                    <SeasonChampionCard key={seasonData.year} season={seasonData} />
                  ))}
                </div>

                {/* All Seasons Links */}
                <div className="mt-16">
                  <h3 className="text-display-sm font-heading font-bold text-foreground mb-8 text-center">
                    All Seasons
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: allSeasons }, (_, i) => 2024 - i).map((year) => (
                      <Link
                        key={year}
                        href={`/championship/${year}`}
                        className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                      >
                        {year}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </Container>
          </Section>

          {/* Records Section */}
          <Section paddingY="xl" background="surface">
            <Container size="2xl">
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

export default function ChampionshipPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section paddingY="xl" background="gradient">
                <Container size="2xl">
                  <div className="text-center max-w-3xl mx-auto animate-pulse">
                    <div className="h-12 w-3/4 bg-border/50 rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-border/50 rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="default">
                <Container size="2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="p-6 bg-surface rounded-2xl border border-border/50 animate-pulse"
                      >
                        <div className="flex items-center gap-4 mb-3">
                          <div className="p-3 bg-border/50 rounded-xl" />
                          <div className="h-4 w-1/3 bg-border/50 rounded" />
                        </div>
                        <div className="h-6 w-1/2 bg-border/50 rounded" />
                      </div>
                    ))}
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="p-6 bg-surface rounded-2xl border border-border/50 animate-pulse"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-4 w-24 bg-border/50 rounded" />
                          <div className="h-6 w-20 bg-border/50 rounded" />
                        </div>
                        <div className="h-8 w-32 bg-border/50 rounded mb-4" />
                        <div className="space-y-3">
                          <div className="h-12 bg-border/50 rounded" />
                          <div className="h-12 bg-border/50 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </Container>
              </Section>
            </Container>
          </main>
          <Footer />
        </div>
      }
    >
      <ChampionshipPageContent />
    </Suspense>
  );
}
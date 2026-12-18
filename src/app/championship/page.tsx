"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassBadge, GlassLoadingState, GlassErrorState, GlassEmptyState, EmptyState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import { Counter } from "@/components/animations/Counter";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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

const ALL_SEASONS = Array.from({ length: 75 }, (_, i) => 2024 - i);

// SVG Icon Components - accept and spread props for className/style
const SvgCalendar = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v12a2 2 0 002 2z" />
  </svg>
);

const SvgTrophy = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const SvgTeam = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const SvgStar = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const SvgRecords = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

function StatCard({ label, value, icon, animated = false }: { label: string; value: string | number; icon: React.ReactNode; animated?: boolean }) {
  const counterRef = useRef<HTMLDivElement>(null);
  const numericValue = typeof value === "number" ? value : parseInt(String(value).replace(/[^\d]/g, ""), 10);

  useEffect(() => {
    if (animated && counterRef.current && numericValue > 0) {
      const ctx = { val: 0 };
      gsap.to(ctx, {
        val: numericValue,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: counterRef.current,
          start: "top 85%",
          once: true,
        },
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = Math.floor(ctx.val).toLocaleString();
          }
        },
      });
    }
  }, [animated, numericValue]);

  return (
    <GlassCard className="relative overflow-hidden" hover strong padding="lg" style={{ "--team-accent": "#F52232", "--team-glow": "#F5223240" } as React.CSSProperties}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />
      <div className="flex items-start gap-4 mb-3">
        <div className="p-3 glass rounded-xl text-[var(--color-accent-primary)] flex-shrink-0">
          {icon}
        </div>
        <p className="text-body-sm font-medium text-secondary mt-1">{label}</p>
      </div>
      <p ref={counterRef} className="font-display-bold text-display-sm text-primary tabular-nums">
        {animated && numericValue > 0 ? "0" : value}
      </p>
    </GlassCard>
  );
}

function ChampionCard({ season }: { season: ChampionshipSeason }) {
  const cardRef = useRef<any>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === card) t.kill();
      });
    };
  }, []);

  return (
    <Link
      href={`/championship/${season.year}`}
      className="block"
    >
      <GlassCard
        ref={cardRef}
        className="relative flex flex-col overflow-hidden"
        hover
        strong
        padding="none"
        style={{ "--team-accent": "#FFD700", "--team-glow": "#FFD70040" } as React.CSSProperties}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-yellow-600" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-micro font-semibold uppercase tracking-wider text-[var(--color-accent-primary)]">
              Round {season.races} • {season.year}
            </span>
            <span className="text-xs font-bold text-yellow-400/80 bg-yellow-400/20 px-3 py-1 rounded-full">
              {season.driversChampion.wins} Wins
            </span>
          </div>
          <p className="font-display-bold text-display-lg text-primary mb-4">
            {season.year}
          </p>

          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between p-3 glass rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-400/20 flex items-center justify-center">
                  <span className="text-lg font-display-bold text-yellow-400">1</span>
                </div>
                <div>
                  <p className="font-medium text-primary">{season.driversChampion.name}</p>
                  <p className="text-body-sm text-secondary">{season.driversChampion.team}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display-bold text-heading-md text-yellow-400 tabular-nums">{season.driversChampion.points} pts</p>
                <p className="text-micro text-secondary">{season.driversChampion.wins} wins</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 glass rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-primary)]/20 flex items-center justify-center">
                  <SvgTeam className="w-5 h-5 text-[var(--color-accent-primary)]" />
                </div>
                <div>
                  <p className="font-medium text-primary">{season.constructorsChampion.name}</p>
                  <p className="text-body-sm text-secondary">Constructors' Champion</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display-bold text-heading-md text-[var(--color-accent-primary)] tabular-nums">{season.constructorsChampion.points} pts</p>
                <p className="text-micro text-secondary">{season.constructorsChampion.wins} wins</p>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>
    </Link>
  );
}

function RecordCard({ label, value }: { label: string; value: string }) {
  return (
    <GlassCard className="p-6 text-center" hover strong>
      <SvgRecords className="w-6 h-6 text-[var(--color-accent-primary)] mx-auto mb-3" />
      <p className="text-body-sm text-secondary mb-2">{label}</p>
      <p className="font-display-bold text-heading-md text-primary">{value}</p>
    </GlassCard>
  );
}

function SeasonLink({ year, isCurrent }: { year: number; isCurrent?: boolean }) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    if (!link) return;

    gsap.fromTo(
      link,
      { opacity: 0, scale: 0.9 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.4,
        ease: "power3.out",
        scrollTrigger: {
          trigger: link,
          start: "top 90%",
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === link) t.kill();
      });
    };
  }, []);

  return (
    <Link
      ref={linkRef}
      href={`/championship/${year}`}
      className={`inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl font-display-bold text-lg md:text-xl transition-all ${
        isCurrent
          ? "bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-deep)] text-white shadow-lg shadow-[var(--color-accent-primary)]/30"
          : "glass text-secondary border-border-hairline hover:border-[var(--color-accent-primary)]/50 hover:bg-[var(--color-accent-primary)]/10 hover:text-primary"
      }`}
    >
      {year}
    </Link>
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
        const [statsRes, seasonRes] = await Promise.all([
          fetch("/api/championship?action=stats"),
          fetch(`/api/championship?action=season&year=${season}`),
        ]);

        if (!statsRes.ok) throw new Error("Failed to fetch championship stats");
        if (!seasonRes.ok) throw new Error("Failed to fetch championship season");

        const stats = await statsRes.json();
        const championshipSeason = await seasonRes.json();

        const recentSeasons = championshipSeason ? [championshipSeason] : [];

        setData({
          recentSeasons,
          stats,
          allSeasons: 75,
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
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main id="main-content" className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
              <Container size="2xl">
                <div className="relative z-10 text-center max-w-3xl mx-auto animate-pulse">
                  <div className="h-12 w-3/4 bg-[var(--color-border-hairline)] rounded mx-auto mb-6" />
                  <div className="h-6 w-1/2 bg-[var(--color-border-hairline)] rounded mx-auto" />
                </div>
              </Container>
            </Section>
            <Section paddingY="xl">
              <Container size="2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <GlassLoadingState key={i} variant="pulse" />
                  ))}
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <GlassLoadingState key={i} variant="pulse" />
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
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main id="main-content" className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
              <Container size="2xl">
                <div className="relative z-10 text-center py-20">
                  <GlassErrorState
                    title="Failed to Load Championship Data"
                    message={error || "Unknown error"}
                    onRetry={() => window.location.reload()}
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

  const { recentSeasons, stats, allSeasons } = data;

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Championship Hero */}
          <Section paddingY="xl" className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
            <Container size="2xl">
              <div className="relative z-10 text-center max-w-3xl mx-auto">
                <h1 className="font-display-bold text-display-xl md:text-display-2xl lg:text-display-3xl text-primary mb-6">
                  Formula 1 Championships
                </h1>
                <p className="text-body-lg md:text-heading-sm text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
                  Complete history of Formula 1 World Champions. Explore every Drivers&apos; and Constructors&apos;
                  championship from 1950 to present, with standings, statistics, and records.
                  <br />Currently viewing: <strong className="text-primary">{season} Season</strong>
                </p>
              </div>
            </Container>
          </Section>

          {/* Championship Stats */}
          <Section paddingY="xl">
            <Container size="2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                <StatCard
                  label="Total Seasons"
                  value={stats.totalSeasons}
                  icon={<SvgCalendar className="w-6 h-6" />}
                  animated
                />
                <StatCard
                  label="Most Drivers&apos; Titles"
                  value={`${stats.mostDriversTitles.driver} (${stats.mostDriversTitles.count})`}
                  icon={<SvgTrophy className="w-6 h-6" />}
                  animated
                />
                <StatCard
                  label="Most Constructors&apos; Titles"
                  value={`${stats.mostConstructorsTitles.team} (${stats.mostConstructorsTitles.count})`}
                  icon={<SvgTeam className="w-6 h-6" />}
                  animated
                />
                <StatCard
                  label="Most Wins in a Season"
                  value={`${stats.mostWinsSeason.driver} - ${stats.mostWinsSeason.wins} wins (${stats.mostWinsSeason.year})`}
                  icon={<SvgStar className="w-6 h-6" />}
                  animated
                />
              </div>

              {/* Recent Seasons */}
              <div className="space-y-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-display-bold text-display-sm text-primary">
                    Recent Champions
                  </h2>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentSeasons.map((seasonData) => (
                    <ChampionCard key={seasonData.year} season={seasonData} />
                  ))}
                </div>

                {/* All Seasons Links */}
                <div className="mt-16">
                  <h3 className="font-display-bold text-display-sm text-primary mb-8 text-center">
                    All Seasons
                  </h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    {ALL_SEASONS.map((year) => (
                      <SeasonLink key={year} year={year} isCurrent={year === season} />
                    ))}
                  </div>
                </div>
              </div>
            </Container>
          </Section>

          {/* Records Section */}
          <Section paddingY="xl" className="bg-obsidian-900/50 border-y border-[var(--color-border-hairline)]">
            <Container size="2xl">
              <h2 className="font-display-bold text-display-sm text-primary mb-8 text-center">
                Championship Records
              </h2>
              <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                <RecordCard
                  label="Most Points in a Season"
                  value={`${stats.mostPointsSeason.driver} - ${stats.mostPointsSeason.points} pts (${stats.mostPointsSeason.year})`}
                />
                <RecordCard
                  label="Most Drivers&apos; Titles"
                  value={`${stats.mostDriversTitles.driver} - ${stats.mostDriversTitles.count} titles`}
                />
                <RecordCard
                  label="Most Constructors&apos; Titles"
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
        <div className="min-h-screen bg-[var(--color-bg-main)]">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section paddingY="xl" className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
                <Container size="2xl">
                  <div className="text-center max-w-3xl mx-auto animate-pulse">
                    <div className="h-12 w-3/4 bg-[var(--color-border-hairline)] rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-[var(--color-border-hairline)] rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl">
                <Container size="2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <GlassLoadingState key={i} variant="pulse" />
                    ))}
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <GlassLoadingState key={i} variant="pulse" />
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
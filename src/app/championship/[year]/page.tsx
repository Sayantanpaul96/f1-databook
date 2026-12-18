"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassBadge, GlassTabs, GlassTabSystem, GlassLoadingState, GlassErrorState, GlassEmptyState, EmptyState, GlassPositionBadge, GlassSessionTypeBadge } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import { AlertTriangle, Info, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Counter } from "@/components/animations/Counter";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ChampionshipStanding {
  position: number;
  driverId?: string;
  teamId?: string;
  name: string;
  teamName: string;
  teamColour: string;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  driverNumber?: number;
  nationality?: string;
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
  driversStandings: ChampionshipStanding[];
  constructorsStandings: ChampionshipStanding[];
  races: number;
  calendar: {
    round: number;
    country: string;
    circuit: string;
    date: string;
    winner: { driver: string; team: string };
  }[];
}

const ALL_SEASONS = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010];

// SVG Icon Components - accept and spread props for className/style
const SvgFlag = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1v12z" />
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

const SvgClock = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const SvgFlagCheckered = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

const SvgLightning = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const SvgX = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// Colored SVG variants for use in stats
const SvgFlagGold = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1v12z" />
  </svg>
);

const SvgTeamRed = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const SvgTrophyRed = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const SvgFlagCheckeredRed = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

const SvgStarRed = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

// Missing SvgFlagRed component
const SvgFlagRed = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1v12z" />
  </svg>
);

function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

function StandingRow({
  standing,
  type,
  index,
}: {
  standing: ChampionshipStanding;
  type: "drivers" | "constructors";
  index: number;
}) {
  const rowRef = useRef<HTMLTableRowElement>(null);
  const isChampion = standing.position === 1;

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    gsap.fromTo(
      row,
      { opacity: 0, x: -20 },
      {
        opacity: 1,
        x: 0,
        duration: 0.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: row,
          start: "top 90%",
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === row) t.kill();
      });
    };
  }, []);

  return (
    <tr
      ref={rowRef}
      key={type === "drivers" ? standing.driverId : standing.teamId}
      className={`${isChampion ? "bg-yellow-400/5" : ""} hover:bg-white/5 transition-colors`}
    >
      <td className="px-4 py-3 font-mono font-bold text-lg">
        <GlassPositionBadge position={standing.position} podium size="sm">{standing.position}</GlassPositionBadge>
      </td>
      {type === "drivers" ? (
        <>
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              {standing.nationality && (
                <Flag code={standing.nationality} size="sm" variant="circle" />
              )}
              <div>
                <p className="font-medium text-primary">{standing.name}</p>
                {standing.driverNumber && (
                  <p className="text-body-sm text-secondary font-mono tabular-nums">#{standing.driverNumber}</p>
                )}
              </div>
            </div>
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-2">
              {standing.teamColour && (
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: standing.teamColour }} />
              )}
              <span className="font-medium text-primary">{standing.teamName}</span>
            </div>
          </td>
        </>
      ) : (
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {standing.teamColour && (
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: standing.teamColour }} />
            )}
            <span className="font-medium text-primary">{standing.name}</span>
          </div>
        </td>
      )}
      <td className="px-4 py-3 text-center font-mono font-semibold text-[var(--color-accent-primary)]">{standing.wins}</td>
      <td className="px-4 py-3 text-center font-mono text-secondary">{standing.podiums}</td>
      <td className="px-4 py-3 text-center font-mono text-secondary">{standing.poles}</td>
      <td className="px-4 py-3 text-center font-mono text-secondary">{standing.fastestLaps}</td>
      <td className="px-4 py-3 text-center font-mono text-secondary">{standing.dnfs}</td>
      <td className="px-4 py-3 text-right font-mono font-bold text-xl text-[var(--color-accent-primary)]">{standing.points}</td>
    </tr>
  );
}

function StandingsTable({
  standings,
  type,
}: {
  standings: ChampionshipStanding[];
  type: "drivers" | "constructors";
}) {
  if (standings.length === 0) {
    return (
      <EmptyState
        illustration={
          <svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        }
        title="No Standings Data"
        message="Standings data not available for this season."
        size="md"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body-sm">
        <thead>
          <tr className="text-left text-secondary border-b border-[var(--color-border-hairline)] bg-obsidian-900/50">
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Pos</th>
            {type === "drivers" ? (
              <>
                <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Driver</th>
                <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Team</th>
              </>
            ) : (
              <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Team</th>
            )}
            <th className="pb-3 px-4 text-center font-semibold uppercase tracking-wider text-micro">
              <span className="flex items-center justify-center gap-1">
                <SvgStar className="w-4 h-4" />
                Wins
              </span>
            </th>
            <th className="pb-3 px-4 text-center font-semibold uppercase tracking-wider text-micro">
              <span className="flex items-center justify-center gap-1">
                <SvgTrophy className="w-4 h-4" />
                Podiums
              </span>
            </th>
            <th className="pb-3 px-4 text-center font-semibold uppercase tracking-wider text-micro">
              <span className="flex items-center justify-center gap-1">
                <SvgLightning className="w-4 h-4" />
                Poles
              </span>
            </th>
            <th className="pb-3 px-4 text-center font-semibold uppercase tracking-wider text-micro">
              <span className="flex items-center justify-center gap-1">
                <SvgClock className="w-4 h-4" />
                FL
              </span>
            </th>
            <th className="pb-3 px-4 text-center font-semibold uppercase tracking-wider text-micro">
              <span className="flex items-center justify-center gap-1">
                <SvgX className="w-4 h-4" />
                DNFs
              </span>
            </th>
            <th className="pb-3 px-4 text-right font-semibold uppercase tracking-wider text-micro">Points</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
          {standings.map((standing, index) => (
            <StandingRow key={type === "drivers" ? standing.driverId : standing.teamId} standing={standing} type={type} index={index} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RaceCalendarTable({ calendar }: { calendar: ChampionshipSeason["calendar"] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body-sm">
        <thead>
          <tr className="text-left text-secondary border-b border-[var(--color-border-hairline)] bg-obsidian-900/50">
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Round</th>
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Grand Prix</th>
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Circuit</th>
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Date</th>
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Winner</th>
            <th className="pb-3 px-4 font-semibold uppercase tracking-wider text-micro">Team</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
          {calendar.map((race) => (
            <tr key={race.round} className="hover:bg-white/5 transition-colors">
              <td className="px-4 py-3 font-mono font-bold text-lg text-secondary">{race.round}</td>
              <td className="px-4 py-3 font-medium text-primary">{race.country} Grand Prix</td>
              <td className="px-4 py-3 text-secondary">{race.circuit}</td>
              <td className="px-4 py-3 text-secondary">
                {new Date(race.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </td>
              <td className="px-4 py-3 font-medium text-primary">{race.winner.driver || "—"}</td>
              <td className="px-4 py-3 text-secondary">{race.winner.team || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChampionCard({
  title,
  name,
  team,
  wins,
  points,
  icon,
  accentColor,
}: {
  title: string;
  name: string;
  team: string;
  wins: number;
  points: number;
  icon: React.ReactNode;
  accentColor: string;
}) {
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
    <GlassCard
      ref={cardRef}
      className="relative p-8 overflow-hidden group"
      strong
      style={{ "--team-accent": accentColor, "--team-glow": `${accentColor}40` } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: `${accentColor}15` }}>
          <GlassPositionBadge position={1} podium size="lg">1</GlassPositionBadge>
        </div>
      </div>
      <div className="relative z-10">
        <p className="text-micro font-semibold uppercase tracking-wider text-[var(--color-accent-primary)] mb-2">
          {title}
        </p>
        <h2 className="font-display-bold text-display-lg text-primary mb-2">
          {name}
        </h2>
        {team && <p className="text-body-lg text-secondary mb-6">{team}</p>}
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${accentColor}20` }}>
              {icon}
            </span>
            <span className="font-bold text-primary">{wins} Wins</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${accentColor}20` }}>
              <SvgTrophy className="w-4 h-4" style={{ color: accentColor }} />
            </span>
            <span className="font-bold text-primary">{points} Points</span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <GlassCard className="p-6 text-center" hover strong>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: "rgba(245,34,50,0.1)" }}>
        {icon}
      </div>
      <p className="text-body-sm text-secondary mb-2">{label}</p>
      <p className="font-display-bold text-heading-md text-primary">{value}</p>
    </GlassCard>
  );
}

function ChampionshipSeasonPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const yearParam = params.year as string;
  const year = parseInt(yearParam, 10);

  const [season, setSeason] = useState<ChampionshipSeason | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"drivers" | "constructors" | "calendar">("drivers");

  useEffect(() => {
    async function fetchChampionshipData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const res = await fetch(`/api/championship?action=season&year=${year}`);

        if (res.status === 404) {
          const errData = await res.json();
          setNotFoundError(errData.error || "Championship season not found");
          setLoading(false);
          return;
        }
        if (!res.ok) throw new Error("Failed to fetch championship season");

        const data = await res.json();
        if (!data) {
          setNotFoundError("Championship season not found");
          return;
        }
        setSeason(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (!isNaN(year)) {
      fetchChampionshipData();
    }
  }, [year]);

  if (loading || isNaN(year)) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main id="main-content" className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
              <Container size="2xl">
                <div className="animate-pulse space-y-8 px-6">
                  <div className="h-32 bg-[var(--color-surface-base)]/50 rounded-2xl" />
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
                    <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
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

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-[var(--color-border-hairline)]" style={{ background: "rgba(245,34,50,0.1)" }}>
              <AlertTriangle className="w-10 h-10 text-[var(--color-accent-primary)] mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">Failed to Load Data</h1>
            <p className="text-secondary mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[var(--color-accent-primary)] text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFoundError || !season) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-[var(--color-border-hairline)]">
              <Info className="w-10 h-10 text-secondary mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">No Data Available</h1>
            <p className="text-secondary mb-6">
              {notFoundError || "No championship data found for this season."}
            </p>
            <p className="text-sm text-secondary/70 mb-8">
              Try selecting a different season from the header dropdown.
            </p>
            <Link
              href="/championship"
              className="inline-flex items-center gap-2 px-6 py-3 glass rounded-xl font-medium text-secondary border border-[var(--color-border-hairline)] hover:border-[var(--color-accent-primary)]/50 hover:bg-[var(--color-accent-primary)]/10 transition-all"
            >
              ← Back to Championships
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const validSeason = season;
  const currentIndex = ALL_SEASONS.indexOf(year);
  const prevYear = ALL_SEASONS[currentIndex - 1];
  const nextYear = ALL_SEASONS[currentIndex + 1];

  const tabs = [
    { id: "drivers", label: "Drivers", icon: <SvgFlag className="w-5 h-5" /> },
    { id: "constructors", label: "Constructors", icon: <SvgTeam className="w-5 h-5" /> },
    { id: "calendar", label: "Calendar", icon: <SvgFlagCheckered className="w-5 h-5" /> },
  ];

  // Type the tab parameter to match what GlassTabSystem expects
  const renderPanel = (tab: { id: string; label: string; icon?: React.ReactNode }) => {
    switch (tab.id) {
      case "drivers":
        return (
          <StandingsTable
            standings={validSeason.driversStandings}
            type="drivers"
          />
        );
      case "constructors":
        return (
          <StandingsTable
            standings={validSeason.constructorsStandings}
            type="constructors"
          />
        );
      case "calendar":
        return (
          <RaceCalendarTable calendar={validSeason.calendar} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Championship Hero */}
          <Section paddingY="xl" className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
            <Container size="2xl">
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
                <div>
                  <p className="text-body-md md:text-body-lg font-medium text-[var(--color-accent-primary)] mb-1">
                    Formula 1
                  </p>
                  <h1 className="font-display-bold text-display-xl md:text-display-2xl lg:text-display-3xl text-primary mb-4">
                    {activeTab === 'drivers' ? 'Drivers' : activeTab === 'constructors' ? 'Constructors' : 'Calendar'} Standings
                  </h1>
                  <p className="text-body-lg text-secondary max-w-2xl">
                    {validSeason.races} races • {validSeason.driversStandings.length} drivers • {validSeason.constructorsStandings.length} teams
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {prevYear && (
                    <Link
                      href={`/championship/${prevYear}`}
                      className="glass-link px-6 py-3 rounded-xl font-medium text-body-sm transition-all flex items-center gap-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {prevYear}
                    </Link>
                  )}
                  {nextYear && (
                    <Link
                      href={`/championship/${nextYear}`}
                      className="px-6 py-3 rounded-xl font-medium text-body-sm transition-all flex items-center gap-2"
                      style={{
                        background: "linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-deep))",
                        color: "#fff",
                      } as React.CSSProperties}
                    >
                      {nextYear}
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </Container>
          </Section>

          {/* Champions Summary */}
          <Section paddingY="xl">
            <Container size="2xl">
              <div className="grid md:grid-cols-2 gap-8 mb-16">
                {/* Drivers Champion */}
                <ChampionCard
                  title="Drivers&apos; Champion"
                  name={validSeason.driversChampion.name}
                  team={validSeason.driversChampion.team}
                  wins={validSeason.driversChampion.wins}
                  points={validSeason.driversChampion.points}
                  icon={<SvgFlagGold />}
                  accentColor="#FFD700"
                />

                {/* Constructors Champion */}
                <ChampionCard
                  title="Constructors&apos; Champion"
                  name={validSeason.constructorsChampion.name}
                  team=""
                  wins={validSeason.constructorsChampion.wins}
                  points={validSeason.constructorsChampion.points}
                  icon={<SvgTeamRed />}
                  accentColor="#F52232"
                />
              </div>

              {/* Season Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
                <StatCard
                  label="Total Races"
                  value={validSeason.races.toString()}
                  icon={<SvgFlagCheckeredRed />}
                />
                <StatCard
                  label="Drivers"
                  value={validSeason.driversStandings.length.toString()}
                  icon={<SvgFlagRed />}
                />
                <StatCard
                  label="Teams"
                  value={validSeason.constructorsStandings.length.toString()}
                  icon={<SvgTeamRed />}
                />
                <StatCard
                  label="Different Winners"
                  value={new Set(validSeason.calendar.map(r => r.winner.driver).filter(Boolean)).size.toString()}
                  icon={<SvgTrophyRed />}
                />
              </div>

              {/* Standings Tabs */}
              <GlassTabSystem
                tabs={tabs}
                defaultTab="drivers"
                onChange={(tabId: string) => setActiveTab(tabId as "drivers" | "constructors" | "calendar")}
                variant="pills"
                size="md"
                fullWidth
                animated
                renderPanel={renderPanel}
                unmountInactive
              />
            </Container>
          </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

export default function ChampionshipSeasonPage() {
  return <ChampionshipSeasonPageContent />;
}
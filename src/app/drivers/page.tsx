"use client";

import { useRef, useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GlassCard, GlassBadge, GlassLoadingState, GlassEmptyState, GlassErrorState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RefreshCw } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Driver {
  id: string;
  number: number;
  code: string;
  firstName: string;
  lastName: string;
  name: string;
  fullName: string;
  broadcastName: string;
  nationality: string;
  dateOfBirth: string;
  placeOfBirth: string;
  debutYear: number;
  teamId?: string;
  teamName?: string;
  teamColour?: string;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  dnfs: number;
  entries: number;
  starts: number;
  currentTeamId?: string;
  careerStats: {
    championships: number;
    wins: number;
    podiums: number;
    poles: number;
    points: number;
    fastestLaps: number;
    dnfs: number;
    totalRaces: number;
  };
  seasonStats: {
    position: number;
    points: number;
    wins: number;
    podiums: number;
    poles: number;
    fastestLaps: number;
    dnfs: number;
    races: number;
  } | null;
  headToHead: Record<string, unknown>;
  headshotUrl?: string;
}

function DriverCard({ driver, index }: { driver: Driver; index: number }) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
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

  const teamColour = driver.teamColour || getTeamColour(driver.teamName);

  return (
    <GlassCard
      ref={cardRef as any}
      className="relative overflow-hidden group"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-glow": `${teamColour}40` } as React.CSSProperties}
    >
      {/* Team color accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />

      <div className="p-6">
        {/* Driver header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <GlassBadge variant="team" size="sm" team="custom" teamAccent={teamColour} className="text-xs">
                {driver.code}
              </GlassBadge>
              {driver.championships > 0 && (
                <GlassBadge variant="accent" size="sm">
                  {driver.championships}×
                </GlassBadge>
              )}
            </div>
            <h3 className="font-display-bold text-heading-lg text-primary truncate">{driver.fullName}</h3>
            <div className="flex items-center gap-2 mt-1 text-body-sm text-secondary">
              <Flag code={driver.nationality} size="sm" />
              <span>{driver.nationality}</span>
            </div>
          </div>

          {/* Driver number */}
          <div className="flex-shrink-0 w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full font-display-bold text-2xl md:text-3xl"
            style={{ background: `linear-gradient(135deg, ${teamColour}, ${teamColour}CC)`, color: "#000" } as React.CSSProperties}
          >
            {`#${driver.number}`}
          </div>
        </div>

        {/* Headshot */}
        {driver.headshotUrl && (
          <div className="relative aspect-[4/5] w-full max-w-xs mx-auto mb-4 overflow-hidden rounded-xl">
            <Image
              src={driver.headshotUrl}
              alt={driver.fullName}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="200px"
            />
          </div>
        )}

        {/* Key stats */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <StatItem label="Titles" value={driver.championships} teamColour={teamColour} />
          <StatItem label="Wins" value={driver.wins} teamColour={teamColour} />
          <StatItem label="Podiums" value={driver.podiums} teamColour={teamColour} />
          <StatItem label="Poles" value={driver.poles} teamColour={teamColour} />
        </div>

        {/* Team info */}
        <div className="space-y-2 text-body-sm mb-4">
          <div className="flex items-center gap-2 text-secondary">
            <span className="w-6 text-right">Team:</span>
            <span className="font-medium text-primary">{driver.teamName || "—"}</span>
          </div>
          <div className="flex items-center gap-2 text-secondary">
            <span className="w-6 text-right">Debut:</span>
            <span className="font-mono-tabular font-medium text-primary">{driver.debutYear}</span>
          </div>
          <div className="flex items-center gap-2 text-secondary">
            <span className="w-6 text-right">Born:</span>
            <span className="font-mono-tabular font-medium text-primary">{new Date(driver.dateOfBirth).getFullYear()}</span>
          </div>
          <div className="flex items-center gap-2 text-secondary">
            <span className="w-6 text-right">Points:</span>
            <span className="font-mono-tabular font-medium text-primary">{driver.points.toLocaleString()}</span>
          </div>
        </div>

        {/* View driver link */}
        <a
          href={`/drivers/${driver.id}`}
          className="glass-link block w-full text-center py-3 rounded-lg font-semibold transition-all duration-300"
          style={{
            background: `linear-gradient(135deg, ${teamColour}, ${teamColour}CC)`,
            color: "#000",
          } as React.CSSProperties}
        >
          View Driver Profile
        </a>
      </div>
    </GlassCard>
  );
}

function StatItem({ label, value, teamColour }: { label: string; value: number; teamColour: string }) {
  return (
    <div className="text-center p-3 rounded-lg glass">
      <div className="font-display-bold text-heading-xl text-primary" style={{ color: teamColour } as React.CSSProperties}>
        {value}
      </div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </div>
  );
}

function getTeamColour(teamName?: string): string {
  const teamColours: Record<string, string> = {
    "Mercedes": "#00D2BE",
    "Red Bull Racing": "#1E41FF",
    "Ferrari": "#DC143C",
    "McLaren": "#FF8700",
    "Aston Martin": "#006F62",
    "Alpine": "#0090FF",
    "Williams": "#005AFF",
    "RB": "#6692FF",
    "Sauber": "#00E701",
    "Haas": "#B6B6B6",
  };
  return teamColours[teamName || ""] || "#666666";
}

function DriversPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDrivers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/drivers?action=all&season=${season}`);
        if (!res.ok) throw new Error("Failed to fetch drivers");
        const data = await res.json();
        setDrivers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchDrivers();
  }, [season]);

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Drivers Hero */}
          <Section paddingY="xl" className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
            <Container size="2xl">
              <div className="relative z-10 text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6" style={{ borderColor: "var(--color-border-hairline)" }}>
                  <span className="text-micro font-semibold uppercase tracking-wider text-[var(--color-accent-primary)]">{season} Season</span>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--color-accent-primary)" }} />
                  <span className="text-micro font-medium text-secondary">{drivers.length || "—"} Drivers</span>
                </div>
                <h1 className="font-display-bold text-display-xl md:text-display-2xl text-primary mb-4">
                  Formula 1 Drivers
                </h1>
                <p className="text-body-lg md:text-heading-sm text-secondary max-w-2xl mx-auto leading-relaxed">
                  Explore every driver on the {season} grid. From world champions to rookies —
                  discover driver profiles, career statistics, team histories, and head-to-head comparisons.
                </p>
              </div>
            </Container>
          </Section>

          {/* Drivers Grid */}
          <Section paddingY="xl" className="relative">
            <Container size="2xl">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <GlassLoadingState key={i} variant="pulse" />
                  ))}
                </div>
              ) : error ? (
                <GlassErrorState
                  title="Failed to Load Drivers"
                  message={error}
                  onRetry={() => window.location.reload()}
                />
              ) : drivers.length === 0 ? (
                <GlassEmptyState
                  title="No Drivers Found"
                  message={`No driver data available for the ${season} season.`}
                  action={
                    <button
                      onClick={() => window.location.reload()}
                      className="glass-button px-6 py-3 bg-accent-primary text-white rounded-xl font-medium hover:bg-accent-primary/90 transition-colors"
                    >
                      Try Different Season
                    </button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {drivers.map((driver, index) => (
                    <DriverCard key={driver.id} driver={driver} index={index} />
                  ))}
                </div>
              )}
            </Container>
          </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

export default function DriversPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--color-bg-main)]">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section paddingY="xl" className="relative">
                <Container size="2xl">
                  <div className="text-center max-w-3xl mx-auto animate-pulse">
                    <div className="h-12 w-3/4 bg-[var(--color-border-hairline)] rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-[var(--color-border-hairline)] rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl">
                <Container size="2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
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
      <DriversPageContent />
    </Suspense>
  );
}
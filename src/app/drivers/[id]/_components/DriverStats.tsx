"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Counter } from "@/components/animations/Counter";
import { GlassCard, GlassTabs } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";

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
}

interface DriverSeasonStats {
  driverId: string;
  season: number;
  teamName: string;
  teamColour: string;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  races: number;
  results?: Array<{
    round: number;
    circuit: string;
    position: number;
    points: number;
    status: string;
    grid: number;
    fastestLap: boolean;
  }>;
  teamId: string;
}

function getTeamColour(teamName?: string, teamColour?: string): string {
  if (teamColour) return teamColour;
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

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

interface DriverStatsProps {
  driver: Driver;
  seasonStats: DriverSeasonStats | null;
  career: DriverSeasonStats[];
}

export function DriverStats({ driver, seasonStats, career }: DriverStatsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<"alltime" | "career" | "season">("alltime");
  const teamColour = getTeamColour(driver.teamName, driver.teamColour);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".stat-card", {
            opacity: 0,
            y: 40,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.1,
          });
        },
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, [activeTab]);

  const allTimeStats = [
    { label: "World Championships", value: driver.championships, suffix: "" },
    { label: "Race Wins", value: driver.wins, suffix: "" },
    { label: "Podium Finishes", value: driver.podiums, suffix: "" },
    { label: "Pole Positions", value: driver.poles, suffix: "" },
    { label: "Fastest Laps", value: driver.fastestLaps, suffix: "" },
    { label: "Career Points", value: driver.points, suffix: "" },
    { label: "Race Entries", value: driver.entries, suffix: "" },
    { label: "Race Starts", value: driver.starts, suffix: "" },
  ];

  const careerTotals = career.reduce(
    (acc, season) => ({
      wins: acc.wins + season.wins,
      podiums: acc.podiums + season.podiums,
      poles: acc.poles + season.poles,
      fastestLaps: acc.fastestLaps + season.fastestLaps,
      points: acc.points + season.points,
      races: acc.races + season.races,
      dnfs: acc.dnfs + season.dnfs,
      seasons: acc.seasons + 1,
    }),
    { wins: 0, podiums: 0, poles: 0, fastestLaps: 0, points: 0, races: 0, dnfs: 0, seasons: 0 }
  );

  const careerStatsData = [
    { label: "Seasons", value: careerTotals.seasons, suffix: "" },
    { label: "Races", value: careerTotals.races, suffix: "" },
    { label: "Wins", value: careerTotals.wins, suffix: "" },
    { label: "Podiums", value: careerTotals.podiums, suffix: "" },
    { label: "Poles", value: careerTotals.poles, suffix: "" },
    { label: "Fastest Laps", value: careerTotals.fastestLaps, suffix: "" },
    { label: "Points", value: careerTotals.points, suffix: "" },
    { label: "DNFs", value: careerTotals.dnfs, suffix: "" },
  ];

  const seasonStatsData = seasonStats
    ? [
        { label: "Championship Position", value: seasonStats.position, suffix: seasonStats.position ? `${getOrdinal(seasonStats.position)}` : "—" },
        { label: "Points Scored", value: seasonStats.points, suffix: " pts" },
        { label: "Wins", value: seasonStats.wins, suffix: "" },
        { label: "Podiums", value: seasonStats.podiums, suffix: "" },
        { label: "Poles", value: seasonStats.poles, suffix: "" },
        { label: "Fastest Laps", value: seasonStats.fastestLaps, suffix: "" },
        { label: "DNFs", value: seasonStats.dnfs, suffix: "" },
        { label: "Races", value: seasonStats.races, suffix: "" },
      ]
    : [];

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SplitText text="CAREER STATISTICS" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">All-time records, career aggregates, and season performance</p>
        </div>

        {/* Tab Navigation */}
        <GlassTabs
          tabs={[
            { id: "alltime", label: "All-Time" },
            { id: "career", label: "Career Totals" },
            { id: "season", label: seasonStats ? `${seasonStats.season} Season` : "Season" },
          ]}
          activeTab={activeTab}
          onChange={(tabId) => setActiveTab(tabId as "alltime" | "career" | "season")}
          variant="pills"
          className="justify-center mb-12"
          teamAccent={teamColour}
        />

        {/* All-Time Stats */}
        {activeTab === "alltime" && (
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `linear-gradient(135deg, ${teamColour}, ${teamColour}CC)` }}>
                <span className="text-primary">∞</span>
              </div>
              <h3 className="font-display-bold text-heading-lg text-primary">All-Time Records</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {allTimeStats.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  colour={teamColour}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {/* Career Totals */}
        {activeTab === "career" && (
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: "linear-gradient(135deg, #666, #888)" }}>
                <span className="text-primary">Σ</span>
              </div>
              <h3 className="font-display-bold text-heading-lg text-primary">Career Totals (from season data)</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {careerStatsData.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  colour="#888"
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {/* Season Stats */}
        {activeTab === "season" && seasonStats && (
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `linear-gradient(135deg, ${seasonStats.teamColour}, ${seasonStats.teamColour}CC)` }}>
                <span className="text-primary">{seasonStats.season.toString().slice(-2)}</span>
              </div>
              <h3 className="font-display-bold text-heading-lg text-primary">{seasonStats.season} Season</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {seasonStatsData.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  colour={seasonStats.teamColour}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {activeTab === "season" && !seasonStats && (
          <div className="text-center py-16 text-secondary">
            <p>No season data available for the selected season.</p>
          </div>
        )}
      </Container>
    </section>
  );
}

import { useState } from "react";

function StatCard({
  label,
  value,
  suffix,
  colour,
  index,
}: {
  label: string;
  value: string | number;
  suffix: string;
  colour: string;
  index: number;
}) {
  return (
    <GlassCard
      className="stat-card relative p-6 text-center"
      padding="none"
      hover
      strong
      style={{ transitionDelay: `${index * 0.05}s` } as React.CSSProperties}>
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[var(--team-accent)] to-transparent" style={{ "--team-accent": colour } as React.CSSProperties} />

      <div className="mb-2">
        <Counter
          value={typeof value === "string" ? parseInt(value.replace(/,/g, "")) : value}
          duration={2}
          suffix={suffix}
          valueClassName="font-display-bold text-display-md text-primary tabular-nums"
          style={{ color: colour } as React.CSSProperties}
        />
      </div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </GlassCard>
  );
}
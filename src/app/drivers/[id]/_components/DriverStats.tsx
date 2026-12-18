"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Counter } from "@/components/animations/Counter";
import { Container } from "@/components/ui/Container";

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
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  races: number;
  results?: unknown[];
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

interface DriverStatsProps {
  driver: Driver;
  seasonStats: DriverSeasonStats | null;
  career: DriverSeasonStats[];
}

export function DriverStats({ driver, seasonStats, career }: DriverStatsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const teamColour = getTeamColour(driver.teamName);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll(".stat-card"), {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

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

  return (
    <section ref={sectionRef} className="py-20 bg-surface">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-display-md font-heading font-bold tracking-tight text-foreground mb-4">
            Career Statistics
          </h2>
          <p className="text-lg text-muted-foreground">
            All-time records and {seasonStats ? `2024 season` : "current season"} performance
          </p>
        </div>

        {/* All-Time Stats */}
        <div className="mb-16">
          <h3 className="text-xl font-heading font-semibold text-foreground mb-8 flex items-center gap-3">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ background: teamColour, color: "#000" } as React.CSSProperties}
            >
              ∞
            </span>
            All-Time Records
          </h3>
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

        {/* Career Summary (aggregated from season data) */}
        <div className="mb-16">
          <h3 className="text-xl font-heading font-semibold text-foreground mb-8 flex items-center gap-3">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ background: "#666", color: "#fff" } as React.CSSProperties}
            >
              Σ
            </span>
            Career Totals (from season data)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {[
              { label: "Seasons", value: careerTotals.seasons, suffix: "" },
              { label: "Races", value: careerTotals.races, suffix: "" },
              { label: "Wins", value: careerTotals.wins, suffix: "" },
              { label: "Podiums", value: careerTotals.podiums, suffix: "" },
              { label: "Poles", value: careerTotals.poles, suffix: "" },
              { label: "Fastest Laps", value: careerTotals.fastestLaps, suffix: "" },
              { label: "Points", value: careerTotals.points, suffix: "" },
              { label: "DNFs", value: careerTotals.dnfs, suffix: "" },
            ].map((stat, index) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                colour="#888"
                index={index}
                isSeason
              />
            ))}
          </div>
        </div>

        {/* Season Stats */}
        {seasonStats && (
          <div>
            <h3 className="text-xl font-heading font-semibold text-foreground mb-8 flex items-center gap-3">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                style={{ background: "#fff", color: "#000" } as React.CSSProperties}
              >
                24
              </span>
              2024 Season
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {seasonStatsData.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  colour={teamColour}
                  index={index}
                  isSeason
                />
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

function StatCard({
  label,
  value,
  suffix,
  colour,
  index,
  isSeason = false,
}: {
  label: string;
  value: string | number;
  suffix: string;
  colour: string;
  index: number;
  isSeason?: boolean;
}) {
  return (
    <div
      className="stat-card relative p-6 rounded-2xl bg-background border border-border/50 transition-all duration-300 hover:border-border hover:shadow-xl"
      style={{
        "--stat-color": colour,
        transitionDelay: `${index * 0.05}s`,
      } as React.CSSProperties}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, var(--stat-color), transparent)` } as React.CSSProperties}
      />

      <div className="text-center">
        <div className="mb-2">
          <Counter
            value={typeof value === "string" ? parseInt(value.replace(/,/g, "")) : value}
            duration={2}
            suffix={suffix}
            valueClassName="text-3xl md:text-4xl font-heading font-black tracking-tight"
            style={{ color: colour } as React.CSSProperties}
          />
        </div>
        <div className="text-sm text-muted-foreground uppercase tracking-wider">{label}</div>
      </div>
    </div>
  );
}

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
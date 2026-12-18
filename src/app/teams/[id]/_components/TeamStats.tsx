"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Counter } from "@/components/animations/Counter";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  country: string;
  colour: string;
  secondaryColour?: string;
  logoUrl?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  chassis: string;
  powerUnit: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

interface TeamSeasonStats {
  teamId: string;
  season: number;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  drivers: Array<{
    number: number;
    name: string;
    points: number;
    position: number;
  }>;
}

interface TeamStatsProps {
  team: Team;
  seasonStats: TeamSeasonStats | null;
}

export function TeamStats({ team, seasonStats }: TeamStatsProps) {
  const sectionRef = useRef<HTMLElement>(null);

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
    { label: "Championships", value: team.championships, suffix: "" },
    { label: "Race Wins", value: team.wins, suffix: "" },
    { label: "Podium Finishes", value: team.podiums, suffix: "" },
    { label: "Pole Positions", value: team.poles, suffix: "" },
    { label: "Fastest Laps", value: team.fastestLaps, suffix: "" },
    { label: "Seasons Competed", value: 2024 - team.firstEntry + 1, suffix: "" },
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
      ]
    : [];

  return (
    <section ref={sectionRef} className="py-20 bg-surface">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-display-md font-heading font-bold tracking-tight text-foreground mb-4">
            Team Statistics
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
              style={{ background: team.colour, color: "#000" } as React.CSSProperties}
            >
              ∞
            </span>
            All-Time Records
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {allTimeStats.map((stat, index) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                colour={team.colour}
                index={index}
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
                style={{ background: team.secondaryColour || team.colour, color: "#000" } as React.CSSProperties}
              >
                24
              </span>
              2024 Season
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {seasonStatsData.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
                  colour={team.secondaryColour || team.colour}
                  index={index}
                  isSeason
                />
              ))}
            </div>
          </div>
        )}
      </div>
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
  value: number;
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
            value={value}
            duration={2}
            suffix={suffix}
            valueClassName="text-4xl md:text-5xl font-heading font-black tracking-tight"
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
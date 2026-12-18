"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Counter, CounterGroup } from "@/components/animations/Counter";
import { GlassCard } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";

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
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <SplitText text="TEAM STATISTICS" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">
            All-time records and {seasonStats ? `2024 season` : "current season"} performance
          </p>
        </div>

        {/* All-Time Stats */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `linear-gradient(135deg, ${team.colour}, ${team.secondaryColour || team.colour})` }}>
              <span className="text-primary">∞</span>
            </div>
            <h3 className="font-display-bold text-heading-lg text-primary">All-Time Records</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {allTimeStats.map((stat, index) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                index={index}
              />
            ))}
          </div>
        </div>

        {/* Season Stats */}
        {seasonStats && (
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `linear-gradient(135deg, ${team.secondaryColour || team.colour}, ${team.colour})` }}>
                <span className="text-primary">24</span>
              </div>
              <h3 className="font-display-bold text-heading-lg text-primary">2024 Season</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              {seasonStatsData.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  label={stat.label}
                  value={stat.value}
                  suffix={stat.suffix}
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
  index,
  isSeason = false,
}: {
  label: string;
  value: number;
  suffix: string;
  index: number;
  isSeason?: boolean;
}) {
  return (
    <GlassCard
      className="stat-card relative p-6 text-center"
      padding="none"
      hover
      style={{ transitionDelay: `${index * 0.05}s` } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent-primary/50 to-transparent" />

      <div className="mb-2">
        <Counter
          value={value}
          duration={2}
          suffix={suffix}
          valueClassName="font-display-bold text-display-md text-primary tabular-nums"
        />
      </div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </GlassCard>
  );
}

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
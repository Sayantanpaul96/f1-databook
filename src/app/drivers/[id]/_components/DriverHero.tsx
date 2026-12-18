"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import Image from "next/image";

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

interface DriverHeroProps {
  driver: Driver;
}

export function DriverHero({ driver }: DriverHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headshotRef = useRef<HTMLImageElement>(null);
  const teamColour = getTeamColour(driver.teamName);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll(".hero-element"), {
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

      gsap.from(section.querySelectorAll(".stat-value"), {
        opacity: 0,
        scale: 0.5,
        duration: 0.6,
        ease: "back.out(1.7)",
        stagger: 0.05,
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-[60vh] flex items-center">
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at center, ${teamColour}15 0%, transparent 70%)`,
        } as React.CSSProperties}
      />

      <div className="relative z-10 w-full">
        <Container size="2xl">
          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12 items-center">
            {/* Left: Driver info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Driver code and number */}
              <div className="hero-element flex items-center gap-4 flex-wrap">
                <span
                  className="px-4 py-2 text-sm font-semibold uppercase tracking-wider rounded"
                  style={{ background: teamColour, color: "#000" } as React.CSSProperties}
                >
                  {driver.code}
                </span>
                <span
                  className="px-4 py-2 text-sm font-black"
                  style={{ background: teamColour, color: "#000" } as React.CSSProperties}
                >
                  #{driver.number}
                </span>
                <Flag code={driver.nationality} size="md" className="ml-2" />
              </div>

              {/* Driver name */}
              <div className="hero-element">
                <h1 className="text-display-lg font-heading font-black tracking-tight text-foreground leading-[0.95]">
                  {driver.firstName} <span className="text-primary">{driver.lastName}</span>
                </h1>
                <p className="text-lg text-muted-foreground mt-2">{driver.fullName}</p>
              </div>

              {/* Current team */}
              {driver.teamName && (
                <div className="hero-element flex items-center gap-4 flex-wrap">
                  <div
                    className="flex items-center gap-3 px-4 py-2 rounded-xl"
                    style={{ background: `${teamColour}20`, borderColor: `${teamColour}40` } as React.CSSProperties}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ background: teamColour } as React.CSSProperties} />
                    <span className="text-sm font-semibold" style={{ color: teamColour } as React.CSSProperties}>
                      Current Team: {driver.teamName}
                    </span>
                  </div>
                </div>
              )}

              {/* Bio info */}
              <div className="hero-element grid grid-cols-2 md:grid-cols-4 gap-4">
                <BioItem label="Born" value={`${new Date(driver.dateOfBirth).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`} />
                <BioItem label="Place of Birth" value={driver.placeOfBirth} />
                <BioItem label="Debut Year" value={driver.debutYear.toString()} />
                <BioItem label="Nationality" value={driver.nationality} />
              </div>
            </div>

            {/* Right: Headshot and key stats */}
            <div className="lg:col-span-1 flex flex-col items-center space-y-6">
              {/* Headshot */}
              <div className="hero-element relative w-48 h-48 md:w-64 md:h-64">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${teamColour}30, transparent 70%)`,
                  } as React.CSSProperties}
                />
                <div className="relative w-full h-full rounded-full overflow-hidden border-4" style={{ borderColor: `${teamColour}40` } as React.CSSProperties}>
                  {driver.headshotUrl ? (
                    <Image
                      ref={headshotRef}
                      src={driver.headshotUrl}
                      alt={driver.fullName}
                      fill
                      className="object-cover"
                      priority
                      sizes="256px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: `${teamColour}20` } as React.CSSProperties}>
                      <span className="text-6xl font-black" style={{ color: teamColour } as React.CSSProperties}>
                        {driver.firstName[0]}{driver.lastName[0]}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Key career stats */}
              <div className="hero-element w-full">
                <Card variant="elevated" className="p-6">
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: teamColour } as React.CSSProperties} />
                    Career Highlights
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <StatValue value={driver.championships} label="Titles" colour={teamColour} />
                    <StatValue value={driver.wins} label="Wins" colour={teamColour} />
                    <StatValue value={driver.podiums} label="Podiums" colour={teamColour} />
                    <StatValue value={driver.poles} label="Poles" colour={teamColour} />
                    <StatValue value={driver.fastestLaps} label="Fastest Laps" colour={teamColour} />
                    <StatValue value={driver.points.toLocaleString()} label="Points" colour={teamColour} />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}

function BioItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-xl bg-surface/50 border border-border/50">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-medium text-foreground mt-1">{value}</div>
    </div>
  );
}

function StatValue({ value, label, colour }: { value: string | number; label: string; colour: string }) {
  return (
    <div className="text-center">
      <div className="stat-value text-3xl font-heading font-black tracking-tight" style={{ color: colour } as React.CSSProperties}>
        {value}
      </div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
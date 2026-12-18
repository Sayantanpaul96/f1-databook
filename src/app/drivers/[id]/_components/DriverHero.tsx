"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import Image from "next/image";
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
  headshotUrl?: string;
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

interface DriverHeroProps {
  driver: Driver;
}

export function DriverHero({ driver }: DriverHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headshotRef = useRef<HTMLImageElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const teamColour = getTeamColour(driver.teamName, driver.teamColour);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      tl.to(section, {
        clipPath: "inset(0 0% 0 0)",
        duration: 1.5,
        ease: "expo.out",
      })
        .fromTo(
          nameRef.current,
          { opacity: 0, y: 60, rotateX: -15 },
          { opacity: 1, y: 0, rotateX: 0, duration: 1.2 },
          "-=0.8"
        )
        .fromTo(
          Array.from(statsRef.current?.children || []),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" },
          "-=0.4"
        );

      // Parallax background
      gsap.to(section, {
        backgroundPosition: "50% 100%",
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const stats = [
    { label: "Championships", value: driver.championships },
    { label: "Race Wins", value: driver.wins },
    { label: "Podium Finishes", value: driver.podiums },
    { label: "Pole Positions", value: driver.poles },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[60vh] flex items-end overflow-hidden"
      style={{
        clipPath: "inset(0 100% 0 0)",
        background: `
          radial-gradient(ellipse 60% 40% at 20% 0%, ${teamColour}15 0%, transparent 60%),
          radial-gradient(ellipse 50% 30% at 80% 100%, ${teamColour}10 0%, transparent 50%),
          var(--color-bg-main)
        `,
      } as React.CSSProperties}
      aria-labelledby="driver-hero-title"
    >
      <div className="absolute inset-0 z-0">
        <div className="relative h-full w-full">
          {driver.headshotUrl && (
            <Image
              src={driver.headshotUrl}
              alt={`${driver.fullName} portrait`}
              fill
              className="object-cover opacity-5 pointer-events-none"
              sizes="100vw"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent" />
        </div>
      </div>

      <div className="relative z-10 w-full px-4 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 items-end">
            {/* Driver Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-6">
                <GlassBadge variant="team" size="md" team="custom" teamAccent={teamColour}>
                  {driver.code}
                </GlassBadge>
                <GlassBadge variant="accent" size="md">
                  #{driver.number}
                </GlassBadge>
                <Flag code={driver.nationality} size="md" />
              </div>

              <h1
                ref={nameRef}
                id="driver-hero-title"
                className="font-display-bold text-display-xl md:text-display-2xl text-primary mb-4"
                style={{ opacity: 0, transform: "translateY(60px) rotateX(-15deg)" }}
              >
                {driver.firstName} <span style={{ color: teamColour }}>{driver.lastName}</span>
              </h1>

              <p className="text-body-lg md:text-heading-sm text-secondary max-w-2xl mb-8">
                {driver.fullName}
              </p>

              {/* Key Stats */}
              <div
                ref={statsRef}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-border-hairline"
                style={{ opacity: 0, transform: "translateY(30px)" }}
              >
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="font-display-bold text-display-md text-primary tabular-nums" style={{ color: teamColour }}>{stat.value}</div>
                    <div className="text-micro text-secondary uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver Details */}
            <div className="lg:col-span-1 space-y-4 text-right lg:text-left">
              <GlassCard className="p-6" padding="none" hover strong style={{ "--team-accent": teamColour } as React.CSSProperties}>
                <h3 className="text-label font-semibold uppercase tracking-wider text-secondary mb-4">Driver Information</h3>
                <dl className="space-y-3 text-body-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Nationality</dt>
                    <dd className="font-medium text-primary text-right lg:text-left flex items-center gap-2">
                      <Flag code={driver.nationality} size="sm" />
                      {driver.nationality}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Date of Birth</dt>
                    <dd className="font-mono-tabular font-medium text-primary text-right lg:text-left">
                      {new Date(driver.dateOfBirth).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Place of Birth</dt>
                    <dd className="font-medium text-primary text-right lg:text-left">{driver.placeOfBirth}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Debut Year</dt>
                    <dd className="font-mono-tabular font-medium text-primary text-right lg:text-left">{driver.debutYear}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Current Team</dt>
                    <dd className="font-medium text-primary text-right lg:text-left flex items-center justify-end lg:justify-start gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: teamColour } as React.CSSProperties}
                      />
                      {driver.teamName || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Career Points</dt>
                    <dd className="font-mono-tabular font-medium text-primary text-right lg:text-left">{driver.points.toLocaleString()}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Race Entries</dt>
                    <dd className="font-mono-tabular font-medium text-primary text-right lg:text-left">{driver.entries}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Race Starts</dt>
                    <dd className="font-mono-tabular font-medium text-primary text-right lg:text-left">{driver.starts}</dd>
                  </div>
                </dl>
              </GlassCard>

              <div className="flex items-center gap-2 p-4 glass rounded-xl" style={{ borderColor: `${teamColour}40` } as React.CSSProperties}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${teamColour}20` } as React.CSSProperties}>
                  <span className="text-sm font-bold" style={{ color: teamColour }}>{driver.teamName?.split(" ").map(w => w[0]).join("") || "?"}</span>
                </div>
                <div className="text-body-sm">
                  <div className="text-secondary">Current Team</div>
                  <div className="font-medium text-primary">{driver.teamName || "Free Agent"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
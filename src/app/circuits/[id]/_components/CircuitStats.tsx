"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Counter } from "@/components/animations/Counter";
import { Container } from "@/components/ui/Container";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number;
  corners: number;
  laps: number;
  type: "street" | "road" | "permanent";
  imageUrl?: string;
  firstGP: number;
  totalRaces: number;
  altitude: number;
  drsZones: number;
  fastestLap?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  mapUrl?: string;
  layoutDescription?: string;
  lapRecord?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  description?: string;
}

interface CircuitStatsProps {
  circuit: Circuit;
}

export function CircuitStats({ circuit }: CircuitStatsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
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
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const stats = [
    { label: "Circuit Length", value: circuit.length.toFixed(3), suffix: " km", icon: "📏" },
    { label: "Race Laps", value: circuit.laps, suffix: "", icon: "🏁" },
    { label: "Total Corners", value: circuit.corners, suffix: "", icon: "🔄" },
    { label: "Race Distance", value: (circuit.length * circuit.laps).toFixed(3), suffix: " km", icon: "📐" },
    { label: "First Grand Prix", value: circuit.firstGP, suffix: "", icon: "📅" },
    { label: "Total Races Held", value: circuit.totalRaces, suffix: "", icon: "🏆" },
    { label: "DRS Zones", value: circuit.drsZones, suffix: "", icon: "⚡" },
    { label: "Altitude", value: circuit.altitude, suffix: " m", icon: "⛰️" },
  ];

  return (
    <section ref={sectionRef} aria-labelledby="stats-heading">
      <header className="text-center max-w-2xl mx-auto mb-16">
        <h2 id="stats-heading" className="text-display-md font-heading font-bold tracking-tight text-foreground mb-4">
          Circuit Statistics
        </h2>
        <p className="text-lg text-muted-foreground">
          Key figures and measurements for {circuit.name}
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.label} {...stat} index={index} />
        ))}
      </div>

      {/* Lap Records */}
      {(circuit.fastestLap || circuit.lapRecord) && (
        <div className="mt-16">
          <h3 className="text-xl font-heading font-semibold text-foreground mb-8 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold bg-accent/20 text-accent">
              ⏱
            </span>
            Lap Records
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {circuit.lapRecord && (
              <RecordCard
                label="Race Lap Record"
                time={circuit.lapRecord.time}
                driver={circuit.lapRecord.driver}
                team={circuit.lapRecord.team}
                year={circuit.lapRecord.year}
                icon="🏁"
              />
            )}
            {circuit.fastestLap && (
              <RecordCard
                label="Fastest Lap Ever"
                time={circuit.fastestLap.time}
                driver={circuit.fastestLap.driver}
                team={circuit.fastestLap.team}
                year={circuit.fastestLap.year}
                icon="⚡"
              />
            )}
          </div>
        </div>
      )}

      {/* Description */}
      <div className="mt-16">
        <h3 className="text-xl font-heading font-semibold text-foreground mb-6">
          About {circuit.name}
        </h3>
        <div className="prose prose-invert max-w-none text-muted-foreground">
          <p>{circuit.description}</p>
        </div>
      </div>
    </section>
  );
}

function StatCard({
  label,
  value,
  suffix,
  icon,
  index,
}: {
  label: string;
  value: string | number;
  suffix: string;
  icon: string;
  index: number;
}) {
  return (
    <div
      className="stat-card relative p-6 rounded-2xl bg-background border border-border/50 transition-all duration-300 hover:border-border hover:shadow-xl"
      style={{ transitionDelay: `${index * 0.05}s` } as React.CSSProperties}
    >
      <div className="text-3xl mb-3">{icon}</div>
      <div className="mb-2">
        <Counter
          value={typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value}
          duration={2}
          suffix={suffix}
          valueClassName="text-3xl md:text-4xl font-heading font-black tracking-tight text-foreground"
        />
      </div>
      <div className="text-sm text-muted-foreground uppercase tracking-wider">{label}</div>
    </div>
  );
}

function RecordCard({
  label,
  time,
  driver,
  team,
  year,
  icon,
}: {
  label: string;
  time: string;
  driver: string;
  team: string;
  year: number;
  icon: string;
}) {
  return (
    <div className="p-6 bg-background border border-border/50 rounded-2xl">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">{icon}</span>
        <h4 className="font-heading font-semibold text-foreground">{label}</h4>
      </div>
      <div className="text-3xl font-heading font-black text-foreground font-mono mb-2">{time}</div>
      <div className="text-muted-foreground">{driver} · {team} · {year}</div>
    </div>
  );
}
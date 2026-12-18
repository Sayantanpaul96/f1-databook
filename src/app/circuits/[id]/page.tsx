"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { GlassCard, GlassBadge, GlassLoadingState, GlassErrorState, GlassEmptyState, EmptyState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertTriangle, Info } from "lucide-react";
import Link from "next/link";

// SVG Icon Components
function SvgChartBar({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function SvgRuler({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    </svg>
  );
}

function SvgClock({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SvgCorner({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}

function SvgDrs({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function SvgAltitude({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2H15a2.5 2.5 0 002.5-2.5V5.5M8 3.935l1.5-1.5M16 3.935l-1.5-1.5" />
    </svg>
  );
}

function SvgFlag({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );
}

function SvgTimer({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="#FFD700" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SvgMap({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function SvgLocation({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    </svg>
  );
}

function SvgCircuitType({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function SvgTrophy({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

function SvgHistory({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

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
  laps: number;
  corners: number;
  firstGP: number;
  lastGP: number;
  totalRaces: number;
  altitude: number;
  drsZones: number;
  fastestLap?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  lapRecord?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  coordinates: {
    lat: number;
    lng: number;
  };
  type: "permanent" | "street" | "road";
  mapUrl?: string;
  layoutUrl?: string;
  imageUrl?: string;
  description: string;
}

interface CircuitSeasonStats {
  circuitId: string;
  season: number;
  layout?: string;
  races: number;
  winner?: {
    driver: string;
    team: string;
    time: string;
  };
  polePosition?: {
    driver: string;
    team: string;
    time: string;
  };
  fastestLap?: {
    driver: string;
    team: string;
    time: string;
  };
}

interface CircuitWinner {
  season: number;
  driver: string;
  team: string;
  grid: number;
  time: string;
  laps: number;
}

const circuitTypeColors: Record<string, string> = {
  permanent: "#00D2BE",
  street: "#FF8700",
  road: "#6692FF",
};

const circuitTypeLabels: Record<string, string> = {
  permanent: "Permanent",
  street: "Street Circuit",
  road: "Road Course",
};

function CircuitHero({ circuit }: { circuit: Circuit }) {
  const heroRef = useRef<HTMLElement>(null);
  const typeColor = circuitTypeColors[circuit.type] || "#666666";

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-title", { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" });
      gsap.from(".hero-meta", { opacity: 0, y: 20, duration: 0.6, delay: 0.2, ease: "power3.out" });
      gsap.from(".stat-item", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.4,
        ease: "power3.out",
      });

      ScrollTrigger.create({
        trigger: hero,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".stat-value", {
            opacity: 0,
            scale: 0.8,
            duration: 0.6,
            stagger: 0.05,
            ease: "back.out(1.7)",
          });
        },
        once: true,
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={heroRef} className="relative min-h-[60vh] flex items-end" style={{ background: `linear-gradient(135deg, ${typeColor}15 0%, transparent 50%, rgba(25,25,31,0.9) 100%)` }}>
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full blur-[200px] opacity-20" style={{ background: typeColor }} />
      </div>

      <Container size="2xl">
        <div className="relative z-10 w-full pb-16 md:pb-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4 hero-meta">
                <GlassBadge variant="team" size="sm" team="custom" teamAccent={typeColor}>
                  {circuitTypeLabels[circuit.type]}
                </GlassBadge>
                <span className="text-body-sm text-secondary uppercase tracking-wider">
                  First GP: {circuit.firstGP} • Last GP: {circuit.lastGP || "Present"}
                </span>
              </div>
              <h1 className="font-display-bold text-display-xl md:text-display-2xl lg:text-display-3xl text-primary hero-title leading-tight mb-2">
                {circuit.name}
              </h1>
              <p className="text-body-lg md:text-heading-sm text-secondary hero-meta max-w-xl">
                {circuit.fullName}, {circuit.city}, {circuit.country}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 hero-meta">
              <a
                href={`/races?circuit=${circuit.id}`}
                className="glass-link px-5 py-2.5 rounded-xl font-medium text-body-sm transition-all"
              >
                View All Races
              </a>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4" role="list">
            <StatItem label="Length" value={`${circuit.length} km`} />
            <StatItem label="Laps" value={circuit.laps} />
            <StatItem label="Corners" value={circuit.corners} />
            <StatItem label="DRS Zones" value={circuit.drsZones} />
            <StatItem label="Altitude" value={`${circuit.altitude}m`} />
            <StatItem label="Total Races" value={circuit.totalRaces} />
          </div>
        </div>
      </Container>
    </section>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-item glass rounded-2xl p-4 md:p-6 text-center" role="listitem">
      <div className="stat-value font-display-bold text-display-sm md:text-display-md text-primary tabular-nums mb-1">
        {value}
      </div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </div>
  );
}

function CircuitStats({ circuit }: { circuit: Circuit }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.from(".stat-card", {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger: 0.05,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  const typeColor = circuitTypeColors[circuit.type] || "#666666";

  return (
    <div ref={sectionRef}>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `${typeColor}20`, color: typeColor }}>
          <SvgChartBar />
        </div>
        <h2 className="font-display-bold text-display-sm text-primary">Circuit Specifications</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Circuit Length" value={`${circuit.length} km`} colour={typeColor} icon={<SvgRuler />} />
        <StatCard label="Race Laps" value={circuit.laps.toString()} colour={typeColor} icon={<SvgClock />} />
        <StatCard label="Corners" value={circuit.corners.toString()} colour={typeColor} icon={<SvgCorner />} />
        <StatCard label="DRS Zones" value={circuit.drsZones.toString()} colour={typeColor} icon={<SvgDrs />} />
        <StatCard label="Altitude" value={`${circuit.altitude} m`} colour={typeColor} icon={<SvgAltitude />} />
        <StatCard label="Total Races" value={circuit.totalRaces.toString()} colour={typeColor} icon={<SvgFlag />} />
      </div>

      {circuit.lapRecord && (
        <div className="mt-8 p-6 glass rounded-2xl border border-[var(--color-border-hairline)]" style={{ borderColor: `${typeColor}40` }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FFD70020" }}>
              <SvgTimer />
            </div>
            <h3 className="font-display-bold text-heading-lg text-primary">Lap Record</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 glass rounded-xl">
              <div className="font-display-bold text-display-md text-primary tabular-nums" style={{ color: "#FFD700" }}>{circuit.lapRecord.time}</div>
              <div className="text-micro text-secondary uppercase tracking-wider">Time</div>
            </div>
            <div className="text-center p-4 glass rounded-xl">
              <div className="font-medium text-primary">{circuit.lapRecord.driver}</div>
              <div className="text-micro text-secondary uppercase tracking-wider">Driver</div>
            </div>
            <div className="text-center p-4 glass rounded-xl">
              <div className="font-medium text-primary">{circuit.lapRecord.team}</div>
              <div className="text-micro text-secondary uppercase tracking-wider">Team</div>
            </div>
            <div className="text-center p-4 glass rounded-xl">
              <div className="font-display-bold text-heading-md text-primary tabular-nums">{circuit.lapRecord.year}</div>
              <div className="text-micro text-secondary uppercase tracking-wider">Year</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, colour, icon }: { label: string; value: string; colour: string; icon: React.ReactNode }) {
  return (
    <GlassCard className="stat-card relative p-6 text-center" padding="none" hover strong style={{ "--team-accent": colour, "--team-glow": `${colour}40` } as React.CSSProperties}>
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[var(--team-accent)] to-transparent" />
      <div className="text-[var(--team-accent)] mb-3">{icon}</div>
      <div className="font-display-bold text-display-sm text-primary tabular-nums mb-1">{value}</div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </GlassCard>
  );
}

function CircuitLayout({ circuit }: { circuit: Circuit }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.from(".layout-image", {
      opacity: 0,
      scale: 0.95,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  const typeColor = circuitTypeColors[circuit.type] || "#666666";

  return (
    <div ref={sectionRef}>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: `${typeColor}20`, color: typeColor }}>
          <SvgMap />
        </div>
        <h2 className="font-display-bold text-display-sm text-primary">Circuit Layout</h2>
      </div>

      <div className="relative">
        <div className="aspect-[16/9] rounded-2xl overflow-hidden layout-image glass" style={{ borderColor: `${typeColor}30` }}>
          <Image
            src={circuit.layoutUrl || `/circuits/${circuit.id}-layout.png`}
            alt={`${circuit.name} circuit layout`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1200px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <h3 className="font-display-bold text-heading-xl text-white mb-1">{circuit.name}</h3>
            <p className="text-white/80">{circuit.length} km • {circuit.corners} corners • {circuitTypeLabels[circuit.type]}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <InfoCard title="Location" value={`${circuit.city}, ${circuit.country}`} icon={<Flag code={circuit.countryCode} size="md" />} colour={typeColor} />
        <InfoCard title="Coordinates" value={`${circuit.coordinates.lat.toFixed(4)}°, ${circuit.coordinates.lng.toFixed(4)}°`} icon={<SvgLocation />} colour={typeColor} />
        <InfoCard title="Circuit Type" value={circuitTypeLabels[circuit.type]} icon={<SvgCircuitType />} colour={typeColor} />
      </div>
    </div>
  );
}

function InfoCard({ title, value, icon, colour }: { title: string; value: string; icon: React.ReactNode; colour: string }) {
  return (
    <GlassCard className="p-5 text-center" hover strong style={{ "--team-accent": colour, "--team-glow": `${colour}40` } as React.CSSProperties}>
      <div className="text-[var(--team-accent)] mb-2">{icon}</div>
      <div className="font-medium text-primary text-body-sm mb-1">{title}</div>
      <div className="text-body text-secondary break-all">{value}</div>
    </GlassCard>
  );
}

function CircuitWinners({ circuit, winners }: { circuit: Circuit; winners: CircuitWinner[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.from(".winner-card", {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger: 0.05,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  const typeColor = circuitTypeColors[circuit.type] || "#666666";

  return (
    <div ref={sectionRef}>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: "#FFD70020", color: "#FFD700" }}>
          <SvgTrophy className="w-5 h-5" />
        </div>
        <h2 className="font-display-bold text-display-sm text-primary">Past Winners</h2>
      </div>

      {winners.length === 0 ? (
        <EmptyState
          illustration={<SvgTrophy className="w-12 h-12 text-muted/50" />}
          title="No Winners Data"
          message="Winner data not available for this circuit."
          size="lg"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {winners
            .slice()
            .sort((a, b) => b.season - a.season)
            .map((winner) => (
              <GlassCard key={winner.season} className="winner-card p-4" hover strong style={{ "--team-accent": typeColor, "--team-glow": `${typeColor}40` } as React.CSSProperties}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#FFD70020" }}>
                      <span className="font-display-bold text-xl text-yellow-500">1</span>
                    </div>
                    <div>
                      <h3 className="font-display-bold text-heading-md text-primary">{winner.driver}</h3>
                      <p className="text-body-sm text-secondary">{winner.team}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display-bold text-heading-lg text-primary tabular-nums">{winner.season}</div>
                    <div className="text-micro text-secondary uppercase tracking-wider">Season</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[var(--color-border-hairline)]">
                  <div className="text-center p-2 glass rounded-xl">
                    <div className="font-display-bold text-heading-md text-primary tabular-nums">{winner.grid}</div>
                    <div className="text-micro text-secondary">Grid</div>
                  </div>
                  <div className="text-center p-2 glass rounded-xl">
                    <div className="font-display-bold text-heading-md text-primary tabular-nums">{winner.laps}</div>
                    <div className="text-micro text-secondary">Laps</div>
                  </div>
                  <div className="text-center p-2 glass rounded-xl">
                    <div className="font-display-bold text-heading-md text-primary tabular-nums">{winner.time}</div>
                    <div className="text-micro text-secondary">Time</div>
                  </div>
                </div>
              </GlassCard>
            ))}
        </div>
      )}
    </div>
  );
}

function CircuitHistory({ circuit, history }: { circuit: Circuit; history: CircuitSeasonStats[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.from(".history-row", {
      opacity: 0,
      y: 10,
      duration: 0.4,
      stagger: 0.03,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  const typeColor = circuitTypeColors[circuit.type] || "#666666";

  return (
    <div ref={sectionRef}>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-sm font-bold" style={{ background: "#66666620", color: "#888" }}>
          <SvgHistory />
        </div>
        <h2 className="font-display-bold text-display-sm text-primary">Circuit History</h2>
      </div>

      {history.length === 0 ? (
        <EmptyState
          illustration={<SvgHistory className="w-12 h-12 text-muted/50" />}
          title="No History Data"
          message="Historical data not available for this circuit."
          size="lg"
        />
      ) : (
        <GlassCard className="overflow-hidden" padding="none" strong style={{ "--team-accent": typeColor } as React.CSSProperties}>
          <div className="overflow-x-auto">
            <table className="w-full text-body-sm">
              <thead>
                <tr className="text-left text-secondary border-b border-[var(--color-border-hairline)] bg-obsidian-900/50">
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Season</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Races</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Winner</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Team</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Winning Time</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Pole Position</th>
                  <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Fastest Lap</th>
                </tr>
              </thead>
              <tbody>
                {history
                  .slice()
                  .sort((a, b) => b.season - a.season)
                  .map((season) => (
                    <tr key={season.season} className="history-row border-b border-[var(--color-border-hairline)]/50 hover:bg-white/5">
                      <td className="py-4 px-6 font-mono-tabular font-medium text-primary">{season.season}</td>
                      <td className="py-4 px-6 text-center text-secondary">{season.races}</td>
                      <td className="py-4 px-6 text-center font-medium text-primary">{season.winner?.driver || "—"}</td>
                      <td className="py-4 px-6 text-center text-secondary">{season.winner?.team || "—"}</td>
                      <td className="py-4 px-6 text-center font-mono-tabular text-primary">{season.winner?.time || "—"}</td>
                      <td className="py-4 px-6 text-center font-medium text-primary">{season.polePosition?.driver || "—"}</td>
                      <td className="py-4 px-6 text-center font-mono-tabular text-primary">{season.fastestLap?.driver || "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}

function CircuitPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const circuitId = params.id as string;
  const season = parseInt(searchParams.get("season") || "2024", 10);

  const [circuit, setCircuit] = useState<Circuit | null>(null);
  const [history, setHistory] = useState<CircuitSeasonStats[] | null>(null);
  const [winners, setWinners] = useState<CircuitWinner[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCircuitData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [circuitRes, historyRes, winnersRes] = await Promise.all([
          fetch(`/api/circuits?action=one&circuitId=${circuitId}&season=${season}`),
          fetch(`/api/circuits?action=history&circuitId=${circuitId}`),
          fetch(`/api/circuits?action=winners&circuitId=${circuitId}`),
        ]);

        // Handle 404 for circuit not found
        if (circuitRes.status === 404) {
          const errData = await circuitRes.json();
          setNotFoundError(errData.error || "Circuit not found");
          setLoading(false);
          return;
        }
        if (!circuitRes.ok) throw new Error("Failed to fetch circuit");

        // Handle 404 for history (not critical)
        if (historyRes.status === 404) {
          setHistory([]);
        } else if (!historyRes.ok) {
          throw new Error("Failed to fetch history");
        } else {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }

        // Handle 404 for winners (not critical)
        if (winnersRes.status === 404) {
          setWinners([]);
        } else if (!winnersRes.ok) {
          throw new Error("Failed to fetch winners");
        } else {
          const winnersData = await winnersRes.json();
          setWinners(winnersData);
        }

        const circuitData = await circuitRes.json();
        if (!circuitData) {
          setNotFoundError("Circuit not found");
          return;
        }

        setCircuit(circuitData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCircuitData();
  }, [circuitId, season]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-10 px-6">
            <div className="h-80 bg-[var(--color-surface-base)]/50 rounded-2xl" />
            <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
            <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
            <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
            <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
          </div>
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

  if (notFoundError || !circuit) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-[var(--color-border-hairline)]">
              <Info className="w-10 h-10 text-secondary mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">No Data Available</h1>
            <p className="text-secondary mb-6">
              {notFoundError || "No circuit data found for this selection."}
            </p>
            <p className="text-sm text-secondary/70 mb-8">
              Try selecting a different season from the header dropdown, or check if the circuit ID is correct.
            </p>
            <Link
              href="/circuits"
              className="inline-flex items-center gap-2 px-6 py-3 glass rounded-xl font-medium text-secondary border border-[var(--color-border-hairline)] hover:border-[var(--color-accent-primary)]/50 hover:bg-[var(--color-accent-primary)]/10 transition-all"
            >
              ← Back to Circuits
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <CircuitHero circuit={circuit} />

      <Section paddingY="xl">
        <Container size="2xl">
          <CircuitStats circuit={circuit} />
        </Container>
      </Section>

      <Section className="bg-obsidian-900/50" paddingY="xl">
        <Container size="2xl">
          <CircuitLayout circuit={circuit} />
        </Container>
      </Section>

      <Section paddingY="xl">
        <Container size="2xl">
          <CircuitWinners circuit={circuit} winners={winners || []} />
        </Container>
      </Section>

      <Section className="bg-obsidian-900/50" paddingY="xl">
        <Container size="2xl">
          <CircuitHistory circuit={circuit} history={history || []} />
        </Container>
      </Section>

      <Footer />
    </div>
  );
}

export default function CircuitPage() {
  return <CircuitPageContent />;
}
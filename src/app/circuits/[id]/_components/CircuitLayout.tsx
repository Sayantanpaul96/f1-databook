"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
  mapUrl?: string;
  layoutDescription?: string;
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
  description?: string;
}

interface CircuitLayoutProps {
  circuit: Circuit;
}

export function CircuitLayout({ circuit }: CircuitLayoutProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<"map" | "layout">("map");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(section.querySelectorAll(".layout-card"), {
          opacity: 0,
          y: 30,
          duration: 0.6,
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
  }, [viewMode]);

  return (
    <section ref={sectionRef} aria-labelledby="layout-heading">
      <header className="text-center max-w-2xl mx-auto mb-12">
        <h2 id="layout-heading" className="text-display-md font-heading font-bold tracking-tight text-foreground mb-4">
          Track Layout
        </h2>
        <p className="text-lg text-muted-foreground">
          Explore the circuit layout and configuration
        </p>
      </header>

      {/* View Toggle */}
      <div className="flex justify-center mb-8">
        <div className="flex bg-background border border-border/50 rounded-xl p-1">
          <button
            onClick={() => setViewMode("map")}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === "map"
                ? "bg-accent text-white shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Track Map
          </button>
          <button
            onClick={() => setViewMode("layout")}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === "layout"
                ? "bg-accent text-white shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Circuit Info
          </button>
        </div>
      </div>

      {viewMode === "map" ? (
        <TrackMap circuit={circuit} />
      ) : (
        <CircuitInfo circuit={circuit} />
      )}
    </section>
  );
}

function TrackMap({ circuit }: { circuit: Circuit }) {
  return (
    <div className="layout-card relative rounded-2xl overflow-hidden bg-background border border-border/50">
      {circuit.mapUrl ? (
        <div className="relative aspect-[16/9]">
          <img
            src={circuit.mapUrl}
            alt={`${circuit.name} track map`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-center text-white/80 text-sm">
            Track Map · {circuit.length.toFixed(3)} km · {circuit.corners} corners
          </div>
        </div>
      ) : (
        <div className="aspect-[16/9] flex items-center justify-center bg-gradient-to-br from-surface to-background">
          <div className="text-center text-muted-foreground">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10l4-8m0 0l4 8m-4-8v10" />
            </svg>
            <p>Track map not available</p>
          </div>
        </div>
      )}

      {/* Corner Legend */}
      <div className="p-6 border-t border-border/50">
        <h3 className="font-heading font-semibold text-foreground mb-4">Key Features</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <FeatureItem label="Length" value={`${circuit.length.toFixed(3)} km`} />
          <FeatureItem label="Corners" value={circuit.corners.toString()} />
          <FeatureItem label="Laps" value={circuit.laps.toString()} />
          <FeatureItem label="DRS Zones" value={circuit.drsZones.toString()} />
        </div>
      </div>
    </div>
  );
}

function CircuitInfo({ circuit }: { circuit: Circuit }) {
  return (
    <div className="space-y-6">
      <div className="layout-card grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-background border border-border/50 rounded-2xl">
        <div>
          <h3 className="font-heading font-semibold text-foreground mb-4">Circuit Details</h3>
          <dl className="space-y-4">
            <DetailRow label="Full Name" value={circuit.fullName} />
            <DetailRow label="Location" value={`${circuit.city}, ${circuit.country}`} />
            <DetailRow label="Coordinates" value={`${circuit.coordinates.lat.toFixed(4)}°, ${circuit.coordinates.lng.toFixed(4)}°`} />
            <DetailRow label="Circuit Type" value={circuit.type === "street" ? "Street Circuit" : circuit.type === "road" ? "Road Course" : "Permanent Circuit"} />
            <DetailRow label="First F1 Race" value={circuit.firstGP.toString()} />
            <DetailRow label="Most Recent Race" value={circuit.lastGP.toString()} />
            <DetailRow label="Total F1 Races" value={circuit.totalRaces.toString()} />
            <DetailRow label="Altitude" value={`${circuit.altitude} m`} />
          </dl>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-foreground mb-4">Track Specifications</h3>
          <dl className="space-y-4">
            <DetailRow label="Circuit Length" value={`${circuit.length.toFixed(3)} km`} />
            <DetailRow label="Race Laps" value={circuit.laps.toString()} />
            <DetailRow label="Race Distance" value={`${(circuit.length * circuit.laps).toFixed(3)} km`} />
            <DetailRow label="Corners" value={`${circuit.corners} (${Math.floor(circuit.corners * 0.6)} right, ${Math.floor(circuit.corners * 0.4)} left)`} />
            <DetailRow label="DRS Zones" value={circuit.drsZones.toString()} />
            <DetailRow label="Pit Lane Length" value="~350 m" />
            <DetailRow label="Pit Lane Time Loss" value="~20-25s" />
            <DetailRow label="Safety Car Probability" value={circuit.type === "street" ? "High" : circuit.type === "road" ? "Medium" : "Medium"} />
          </dl>
        </div>
      </div>

      {/* Lap Records */}
      {(circuit.fastestLap || circuit.lapRecord) && (
        <div className="layout-card grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-background border border-border/50 rounded-2xl">
          {circuit.lapRecord && (
            <RecordDetail
              title="Race Lap Record"
              time={circuit.lapRecord.time}
              driver={circuit.lapRecord.driver}
              team={circuit.lapRecord.team}
              year={circuit.lapRecord.year}
              icon="🏁"
            />
          )}
          {circuit.fastestLap && (
            <RecordDetail
              title="Fastest Lap Ever"
              time={circuit.fastestLap.time}
              driver={circuit.fastestLap.driver}
              team={circuit.fastestLap.team}
              year={circuit.fastestLap.year}
              icon="⚡"
            />
          )}
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2 border-b border-border/30 last:border-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground text-right sm:text-left">{value}</dd>
    </div>
  );
}

function RecordDetail({
  title,
  time,
  driver,
  team,
  year,
  icon,
}: {
  title: string;
  time: string;
  driver: string;
  team: string;
  year: number;
  icon: string;
}) {
  return (
    <div className="p-4 bg-background/50 rounded-xl border border-border/50">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-3xl">{icon}</span>
        <h4 className="font-heading font-semibold text-foreground">{title}</h4>
      </div>
      <div className="text-4xl font-heading font-black text-foreground font-mono mb-2">{time}</div>
      <div className="text-muted-foreground">{driver} · {team}</div>
      <div className="text-xs text-muted-foreground mt-1">Set in {year}</div>
    </div>
  );
}

function FeatureItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-3 bg-background/50 rounded-xl">
      <div className="text-2xl font-heading font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
    </div>
  );
}
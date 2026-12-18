"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";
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

interface CircuitWinner {
  season: number;
  driver: string;
  team: string;
  grid: number;
  time: string;
  laps: number;
}

interface CircuitWinnersProps {
  circuit: Circuit;
  winners: CircuitWinner[];
}

export function CircuitWinners({ circuit, winners }: CircuitWinnersProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({ key: "season", direction: "desc" });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(section.querySelectorAll(".winner-row, .winner-card"), {
          opacity: 0,
          y: 20,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [viewMode, sortConfig]);

  const sortedWinners = [...winners].sort((a, b) => {
    const aVal = a[sortConfig.key as keyof CircuitWinner];
    const bVal = b[sortConfig.key as keyof CircuitWinner];
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Calculate most successful driver
  const driverWins = winners.reduce((acc, w) => {
    acc[w.driver] = (acc[w.driver] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topDriver = Object.entries(driverWins).sort((a, b) => b[1] - a[1])[0];

  return (
    <section ref={sectionRef} aria-labelledby="winners-heading">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12">
        <div>
          <h2 id="winners-heading" className="text-display-md font-heading font-bold tracking-tight text-foreground mb-2">
            Race Winners
          </h2>
          <p className="text-lg text-muted-foreground">
            Every winner at {circuit.name} since {circuit.firstGP}
          </p>
        </div>

        {/* Stats Summary */}
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-foreground">{winners.length}</span>
            <span className="text-muted-foreground">Winners</span>
          </div>
          <div className="w-px h-6 bg-border/50" />
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-foreground">{Object.keys(driverWins).length}</span>
            <span className="text-muted-foreground">Different Drivers</span>
          </div>
          {topDriver && (
            <>
              <div className="w-px h-6 bg-border/50" />
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-accent">{topDriver[1]}</span>
                <span className="text-muted-foreground">Most Wins ({topDriver[0]})</span>
              </div>
            </>
          )}
        </div>
      </header>

      {/* View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div className="flex bg-background border border-border/50 rounded-xl p-1">
          <button
            onClick={() => setViewMode("table")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === "table"
                ? "bg-accent text-white shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode("cards")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              viewMode === "cards"
                ? "bg-accent text-white shadow"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Cards
          </button>
        </div>
      </div>

      {winners.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="text-muted-foreground">No race winners recorded for this circuit yet.</p>
        </Card>
      ) : viewMode === "table" ? (
        <WinnersTable winners={sortedWinners} sortConfig={sortConfig} onSort={handleSort} circuit={circuit} />
      ) : (
        <WinnersCards winners={sortedWinners} circuit={circuit} />
      )}
    </section>
  );
}

function WinnersTable({
  winners,
  sortConfig,
  onSort,
  circuit,
}: {
  winners: CircuitWinner[];
  sortConfig: { key: string; direction: "asc" | "desc" };
  onSort: (key: string) => void;
  circuit: Circuit;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground border-b border-border/50">
            <th className="pb-3 px-4 font-medium cursor-pointer hover:text-foreground" onClick={() => onSort("season")}>
              Season
              <SortIndicator key="season" config={sortConfig} />
            </th>
            <th className="pb-3 px-4 font-medium cursor-pointer hover:text-foreground" onClick={() => onSort("driver")}>
              Winner
              <SortIndicator key="driver" config={sortConfig} />
            </th>
            <th className="pb-3 px-4 font-medium cursor-pointer hover:text-foreground" onClick={() => onSort("team")}>
              Team
              <SortIndicator key="team" config={sortConfig} />
            </th>
            <th className="pb-3 px-4 font-medium text-center cursor-pointer hover:text-foreground" onClick={() => onSort("grid")}>
              Grid
              <SortIndicator key="grid" config={sortConfig} />
            </th>
            <th className="pb-3 px-4 font-medium text-center">Time</th>
            <th className="pb-3 px-4 font-medium text-center">Laps</th>
          </tr>
        </thead>
        <tbody>
          {winners.map((winner) => (
            <tr key={winner.season} className="winner-row border-b border-border/30 hover:bg-background/50">
              <td className="py-4 px-4 font-medium text-foreground">{winner.season}</td>
              <td className="py-4 px-4 font-semibold text-foreground">{winner.driver}</td>
              <td className="py-4 px-4 text-muted-foreground">{winner.team}</td>
              <td className="py-4 px-4 text-center text-muted-foreground">
                {winner.grid > 0 ? `P${winner.grid}` : "—"}
              </td>
              <td className="py-4 px-4 text-center font-mono text-foreground">{winner.time}</td>
              <td className="py-4 px-4 text-center text-muted-foreground">{winner.laps}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WinnersCards({ winners, circuit }: { winners: CircuitWinner[]; circuit: Circuit }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {winners.map((winner) => (
        <Card key={winner.season} className="winner-card p-5" variant="elevated">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <div className="text-lg font-heading font-bold text-foreground">{winner.driver}</div>
              <div className="text-sm text-muted-foreground">{winner.team}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-heading font-black text-accent">{winner.season}</div>
              <div className="text-xs text-muted-foreground">Season</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div className="p-3 rounded-lg bg-background/50">
              <div className="text-lg font-bold font-mono text-foreground">{winner.time}</div>
              <div className="text-xs text-muted-foreground">Race Time</div>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <div className="text-lg font-bold text-foreground">{winner.laps}</div>
              <div className="text-xs text-muted-foreground">Laps</div>
            </div>
            <div className="p-3 rounded-lg bg-background/50">
              <div className="text-lg font-bold text-foreground">
                {winner.grid > 0 ? `P${winner.grid}` : "—"}
              </div>
              <div className="text-xs text-muted-foreground">Grid</div>
            </div>
          </div>

          <div className="pt-3 border-t border-border/50 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {circuit.length.toFixed(3)} km × {winner.laps} laps = {(circuit.length * winner.laps).toFixed(3)} km
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function SortIndicator({
  key,
  config,
}: {
  key: string;
  config: { key: string; direction: "asc" | "desc" };
}) {
  if (config.key !== key) return null;
  return (
    <span className="ml-1 inline-flex" style={{ transform: config.direction === "desc" ? "rotate(180deg)" : "none" }}>
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    </span>
  );
}
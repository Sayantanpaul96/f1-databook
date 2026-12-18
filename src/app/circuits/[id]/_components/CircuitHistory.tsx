"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

interface CircuitSeasonStats {
  season: number;
  layout?: string;
  races: number;
  winner?: {
    driver: string;
    team: string;
  };
  polePosition?: {
    driver: string;
    team: string;
  };
  fastestLap?: {
    driver: string;
    team: string;
  };
}

interface CircuitHistoryProps {
  circuit: Circuit;
  history: CircuitSeasonStats[];
}

export function CircuitHistory({ circuit, history }: CircuitHistoryProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(section.querySelectorAll(".history-row"), {
          opacity: 0,
          y: 20,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.03,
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

  const sortedHistory = history.slice().sort((a, b) => b.season - a.season);

  return (
    <section ref={sectionRef} aria-labelledby="history-heading">
      <header className="text-center max-w-2xl mx-auto mb-12">
        <h2 id="history-heading" className="text-display-md font-heading font-bold tracking-tight text-foreground mb-4">
          Race History
        </h2>
        <p className="text-lg text-muted-foreground">
          Every Formula 1 race held at {circuit.name} ({history.length} races)
        </p>
      </header>

      {history.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="text-muted-foreground">No race history available for this circuit.</p>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b border-border/50">
                <th className="pb-3 px-4 font-medium">Season</th>
                <th className="pb-3 px-4 font-medium text-center">Layout</th>
                <th className="pb-3 px-4 font-medium text-center">Races</th>
                <th className="pb-3 px-4 font-medium text-center">Winner</th>
                <th className="pb-3 px-4 font-medium text-center">Team</th>
                <th className="pb-3 px-4 font-medium text-center">Pole Position</th>
                <th className="pb-3 px-4 font-medium text-center">Fastest Lap</th>
              </tr>
            </thead>
            <tbody>
              {sortedHistory.map((season) => (
                <tr key={season.season} className="history-row border-b border-border/30 hover:bg-background/50">
                  <td className="py-4 px-4 font-medium text-foreground">{season.season}</td>
                  <td className="py-4 px-4 text-center text-muted-foreground">
                    {season.layout || "Standard"}
                  </td>
                  <td className="py-4 px-4 text-center font-medium text-foreground">{season.races}</td>
                  <td className="py-4 px-4 text-center">
                    {season.winner ? (
                      <span className="font-semibold text-foreground">{season.winner.driver}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center text-muted-foreground">
                    {season.winner?.team || "—"}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {season.polePosition ? (
                      <span className="text-sm font-medium text-accent">{season.polePosition.driver}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {season.fastestLap ? (
                      <span className="text-sm font-medium" style={{ color: "#FF8700" }}>{season.fastestLap.driver}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Summary Stats */}
      {history.length > 0 && (
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryCard
            label="Total Races"
            value={history.reduce((sum, s) => sum + s.races, 0).toString()}
            icon="🏁"
          />
          <SummaryCard
            label="Unique Winners"
            value={new Set(history.map(s => s.winner?.driver).filter(Boolean)).size.toString()}
            icon="🏆"
          />
          <SummaryCard
            label="Unique Pole Sitters"
            value={new Set(history.map(s => s.polePosition?.driver).filter(Boolean)).size.toString()}
            icon="🥇"
          />
          <SummaryCard
            label="Years Hosted"
            value={`${circuit.firstGP}–${circuit.lastGP}`}
            icon="📅"
          />
        </div>
      )}
    </section>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <Card variant="elevated" className="p-6 text-center">
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-3xl font-heading font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
    </Card>
  );
}
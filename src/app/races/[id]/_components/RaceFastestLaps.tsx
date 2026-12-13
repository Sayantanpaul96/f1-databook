"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";
import type { RaceSession } from "@/server/services/races";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

interface RaceFastestLapsProps {
  race: RaceSession;
}

export function RaceFastestLaps({ race }: RaceFastestLapsProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(card.querySelectorAll("tbody tr"), {
          opacity: 0,
          y: 20,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.03,
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
          },
        });
      }
    }, card);

    return () => ctx.revert();
  }, []);

  // Get top 10 fastest laps from results
  const fastestLaps = race.results
    .filter(r => r.fastestLapTime)
    .sort((a, b) => (a.fastestLapTime || 0) - (b.fastestLapTime || 0))
    .slice(0, 10);

  if (fastestLaps.length === 0) {
    return (
      <Card ref={cardRef} variant="default" className="text-center py-8">
        <p className="text-muted-foreground">Fastest lap data not available</p>
      </Card>
    );
  }

  return (
    <Card ref={cardRef} variant="default">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-xl font-heading font-bold text-foreground">Fastest Laps</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50 bg-surface/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pos</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Team</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lap</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {fastestLaps.map((result, index) => (
              <tr key={result.driverId} className="hover:bg-surface/50 transition-colors">
                <td className="px-4 py-3 font-mono font-bold text-lg">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-heading ${
                    index === 0 ? "text-yellow-400 bg-yellow-400/20" :
                    index === 1 ? "text-gray-300 bg-gray-300/20" :
                    index === 2 ? "text-amber-700 bg-amber-700/20" :
                    "text-muted-foreground"
                  }`}>
                    {index + 1}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Flag code={result.nationality} size="sm" />
                    <div>
                      <p className="font-medium text-foreground">{result.driverName}</p>
                      <p className="text-xs text-muted-foreground font-mono">{result.driverCode}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: result.teamColour }}
                    />
                    <span className="font-medium text-foreground">{result.teamName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">
                  {formatLapTime(result.fastestLapTime!)}
                </td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                  {result.fastestLapLap}
                </td>
                <td className="px-4 py-3 text-center font-mono text-sm text-muted-foreground">
                  {index === 0 ? "—" : `+${((result.fastestLapTime! - fastestLaps[0].fastestLapTime!) / 1000).toFixed(3)}s`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(3);
  return `${minutes}:${seconds.padStart(6, "0")}`;
}
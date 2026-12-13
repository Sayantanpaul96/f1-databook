"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";
import type { RaceSession, RaceResult } from "@/server/services/races";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

interface RaceResultsTableProps {
  race: RaceSession;
}

export function RaceResultsTable({ race }: RaceResultsTableProps) {
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const table = tableRef.current;
    if (!table) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(table.querySelectorAll("tbody tr"), {
          opacity: 0,
          y: 20,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.03,
          scrollTrigger: {
            trigger: table,
            start: "top 85%",
          },
        });
      }
    }, table);

    return () => ctx.revert();
  }, []);

  const getPositionColor = (position: number) => {
    if (position === 1) return "text-yellow-400 bg-yellow-400/20";
    if (position === 2) return "text-gray-300 bg-gray-300/20";
    if (position === 3) return "text-amber-700 bg-amber-700/20";
    if (position <= 10) return "text-green-400 bg-green-400/20";
    return "text-muted-foreground";
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("finished") || s === "+1 lap" || s === "+2 laps") return "text-green-400";
    if (s.includes("accident") || s.includes("collision") || s.includes("damage")) return "text-red-400";
    if (s.includes("mechanical") || s.includes("engine") || s.includes("gearbox") || s.includes("hydraulics") || s.includes("power")) return "text-orange-400";
    if (s.includes("electrical") || s.includes("ers") || s.includes("mgu")) return "text-yellow-400";
    if (s.includes("brake") || s.includes("suspension")) return "text-amber-400";
    return "text-muted-foreground";
  };

  return (
    <Card ref={tableRef} variant="default" className="overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-xl font-heading font-bold text-foreground">Race Classification</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50 bg-surface/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pos</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Team</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Grid</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Laps</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gap / Interval</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pits</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fastest</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pts</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {race.results.map((result, index) => (
              <tr
                key={result.driverId}
                className="hover:bg-surface/50 transition-colors"
                data-row-index={index}
              >
                <td className="px-4 py-3 font-mono font-bold text-lg">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl font-heading ${getPositionColor(result.position)}`}>
                    {result.position}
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
                <td className="px-4 py-3 text-center font-mono font-semibold">
                  {result.grid}
                </td>
                <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                  {result.laps}
                </td>
                <td className="px-4 py-3 text-center font-mono text-sm">
                  {result.position === 1 ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <div className="text-center">
                      <div className="font-semibold text-foreground">{result.gap}</div>
                      <div className="text-xs text-muted-foreground">{result.interval}</div>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">
                  {result.pitStops}
                </td>
                <td className="px-4 py-3 text-center">
                  {result.fastestLap && (
                    <span className="inline-flex items-center gap-1 text-accent font-medium">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      FL
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center font-mono font-bold text-lg text-accent">
                  {result.points}
                </td>
                <td className="px-4 py-3">
                  <span className={`text-sm ${getStatusColor(result.status)}`}>
                    {result.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
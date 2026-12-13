"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Card } from "@/components/ui/Card";
import type { RaceSession } from "@/server/services/races";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

interface RaceInfoProps {
  race: RaceSession;
}

export function RaceInfo({ race }: RaceInfoProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(card.querySelectorAll(".stat-row"), {
          opacity: 0,
          x: -20,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
          },
        });
      }
    }, card);

    return () => ctx.revert();
  }, []);

  const stats = [
    { label: "Race Distance", value: `${race.raceDistance.toLocaleString()} km` },
    { label: "Total Laps", value: race.totalLaps.toString() },
    { label: "Race Duration", value: formatDuration(race.results[0]?.laps || 0) },
    { label: "Safety Car Periods", value: race.safetyCars.toString() },
    { label: "Red Flags", value: race.redFlags.toString() },
    { label: "Attendance", value: race.attendance ? race.attendance.toLocaleString() : "N/A" },
  ];

  return (
    <Card ref={cardRef} variant="default">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-heading font-bold text-foreground">Race Info</h2>
      </div>
      <div className="p-6 space-y-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className="stat-row flex justify-between items-center py-2 border-b border-border/30 last:border-0">
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <span className="font-mono font-medium text-foreground">{stat.value}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function formatDuration(laps: number): string {
  // Rough estimate: ~90 seconds per lap
  const totalSeconds = laps * 90;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}
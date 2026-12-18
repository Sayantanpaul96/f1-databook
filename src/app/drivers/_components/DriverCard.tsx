"use client";

import Link from "next/link";
import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";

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

interface DriverCardProps {
  driver: Driver;
}

export function DriverCard({ driver }: DriverCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const headshotRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === card) t.kill();
      });
    };
  }, []);

  const getTeamColour = (teamName?: string): string => {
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
  };

  const teamColour = getTeamColour(driver.teamName);

  return (
    <Card
      ref={cardRef}
      className="relative overflow-hidden group"
      style={{
        "--driver-color": teamColour,
      } as React.CSSProperties}
    >
      {/* Team color accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ background: teamColour } as React.CSSProperties}
      />

      <div className="p-6">
        {/* Driver header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <span
              className="inline-block px-2 py-1 text-xs font-semibold uppercase tracking-wider rounded"
              style={{ background: teamColour, color: "#000" } as React.CSSProperties}
            >
              {driver.code}
            </span>
            <h3 className="text-xl font-heading font-bold text-foreground mt-2 truncate">
              {driver.fullName}
            </h3>
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <Flag code={driver.nationality} size="sm" />
              <span>{driver.nationality}</span>
            </div>
          </div>

          {/* Driver number */}
          <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center rounded-full text-2xl font-black"
            style={{ background: teamColour, color: "#000" } as React.CSSProperties}
          >
            #{driver.number}
          </div>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{driver.championships}</div>
            <div className="text-xs text-muted-foreground">Titles</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{driver.wins}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{driver.podiums}</div>
            <div className="text-xs text-muted-foreground">Podiums</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{driver.poles}</div>
            <div className="text-xs text-muted-foreground">Poles</div>
          </div>
        </div>

        {/* Team info */}
        <div className="space-y-2 text-sm mb-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Team:</span>
            <span className="text-foreground font-medium">{driver.teamName || "—"}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Debut:</span>
            <span className="text-foreground font-medium">{driver.debutYear}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Born:</span>
            <span className="text-foreground font-medium">{new Date(driver.dateOfBirth).getFullYear()}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Career Points:</span>
            <span className="text-foreground font-medium">{driver.points.toLocaleString()}</span>
          </div>
        </div>

        {/* View driver link */}
        <Link
          href={`/drivers/${driver.id}`}
          className="block w-full text-center py-3 rounded-lg font-semibold transition-all duration-300 group-hover:scale-[1.02]"
          style={{
            background: teamColour,
            color: "#000",
          } as React.CSSProperties}
        >
          View Driver Profile
        </Link>
      </div>
    </Card>
  );
}
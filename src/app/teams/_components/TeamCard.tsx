"use client";

import Link from "next/link";
import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}
import { Flag } from "@/components/ui/Flag";
import type { FlagProps } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";

interface Team {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  secondaryColour?: string;
  base: string;
  country: string;
  teamPrincipal?: string;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  firstEntry: number;
  logoUrl?: string;
  chassis?: string;
  powerUnit?: string;
  technicalDirector?: string;
  website?: string;
}

interface TeamCardProps {
  team: Team;
}

export function TeamCard({ team }: TeamCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);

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

  return (
    <Card
      ref={cardRef}
      className="relative overflow-hidden group"
      style={{
        "--team-color": team.colour,
        "--team-secondary": team.secondaryColour || team.colour,
      } as React.CSSProperties}
    >
      {/* Team color accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, var(--team-color), var(--team-secondary))` } as React.CSSProperties}
      />

      <div className="p-6">
        {/* Team header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <span
              className="inline-block px-2 py-1 text-xs font-semibold uppercase tracking-wider rounded"
              style={{ background: team.colour, color: "#000" } as React.CSSProperties}
            >
              {team.country}
            </span>
            <h3 className="text-xl font-heading font-bold text-foreground mt-2 truncate">
              {team.name}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{team.fullName}</p>
          </div>

          {/* Team logo */}
          <div className="flex-shrink-0 w-16 h-16 relative">
            {team.logoUrl && (
              <img
                ref={logoRef}
                src={team.logoUrl}
                alt={`${team.name} logo`}
                className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                loading="lazy"
              />
            )}
          </div>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{team.championships}</div>
            <div className="text-xs text-muted-foreground">Titles</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{team.wins}</div>
            <div className="text-xs text-muted-foreground">Wins</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{team.podiums}</div>
            <div className="text-xs text-muted-foreground">Podiums</div>
          </div>
          <div className="text-center p-2 rounded-lg bg-surface">
            <div className="text-2xl font-heading font-bold text-foreground">{team.poles}</div>
            <div className="text-xs text-muted-foreground">Poles</div>
          </div>
        </div>

        {/* Team info */}
        <div className="space-y-2 text-sm mb-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Flag code={team.country} size="sm" />
            <span>{team.base}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="w-3 h-3 rounded-full" style={{ background: team.colour } as React.CSSProperties} />
            <span>First entry: {team.firstEntry}</span>
          </div>
          {team.technicalDirector && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <span>Technical Director:</span>
              <span className="text-foreground font-medium">{team.technicalDirector}</span>
            </div>
          )}
          {team.teamPrincipal && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <span>Team Principal:</span>
              <span className="text-foreground font-medium">{team.teamPrincipal}</span>
            </div>
          )}
        </div>

        {/* Current drivers indicator */}
        {team.currentDriverNumbers.length > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs text-muted-foreground">Current Drivers:</span>
            <div className="flex flex-wrap gap-1">
              {team.currentDriverNumbers.slice(0, 2).map((num: number) => (
                <span
                  key={num}
                  className="px-2 py-0.5 text-xs font-semibold rounded"
                  style={{ background: team.colour, color: "#000" } as React.CSSProperties}
                >
                  #{num}
                </span>
              ))}
              {team.currentDriverNumbers.length > 2 && (
                <span className="px-2 py-0.5 text-xs text-muted-foreground">
                  +{team.currentDriverNumbers.length - 2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* View team link */}
        <Link
          href={`/teams/${team.id}`}
          className="block w-full text-center py-3 rounded-lg font-semibold transition-all duration-300 group-hover:scale-[1.02]"
          style={{
            background: `linear-gradient(135deg, var(--team-color), var(--team-secondary))`,
            color: "#000",
          } as React.CSSProperties}
        >
          View Team Profile
        </Link>
      </div>
    </Card>
  );
}
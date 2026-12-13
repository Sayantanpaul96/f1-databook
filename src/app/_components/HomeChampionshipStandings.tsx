"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { SplitText } from "@/components/animations/SplitText";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import { ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface DriverStanding {
  position: number;
  name: string;
  teamName: string;
  teamColour: string;
  points: number;
  driverNumber: number;
  nationality: string;
}

interface HomeChampionshipStandingsProps {
  standings: DriverStanding[];
  season: number;
}

export function HomeChampionshipStandings({ standings, season }: HomeChampionshipStandingsProps) {
  const championshipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: championshipRef.current,
        start: "top 75%",
        onEnter: () => gsap.fromTo(".champ-row", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: "expo.out" }),
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div ref={championshipRef}>
      <div className="flex items-end justify-between mb-10">
        <div>
          <SplitText text="CHAMPIONSHIP STANDINGS" as="h2" className="font-display text-display-md text-primary mb-2" split="words" stagger={0.08} />
          <p className="text-body text-secondary">Top 5 drivers after the {season} season</p>
        </div>
        <Badge variant="accent" size="md" dot>Live Standings</Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left" role="table">
          <thead>
            <tr className="border-b border-default">
              <th className="pb-4 text-label text-secondary font-mono">POS</th>
              <th className="pb-4 text-label text-secondary">DRIVER</th>
              <th className="pb-4 text-label text-secondary">TEAM</th>
              <th className="pb-4 text-label text-secondary font-mono tabular-nums">PTS</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((entry) => (
              <tr
                key={entry.name}
                className="champ-row border-b border-default/50 hover:bg-surface-elevated transition-colors"
                style={{ opacity: 0, transform: "translateX(-30px)" }}
              >
                <td className="py-4 font-display text-heading-md text-primary">{entry.position}</td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <Flag code={entry.nationality} size="sm" variant="rectangle" />
                    <div>
                      <p className="font-medium text-primary">{entry.name}</p>
                      <p className="text-micro text-secondary font-mono">#{entry.driverNumber}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 text-body text-secondary">
                  <span
                    className="inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium"
                    style={{ backgroundColor: `${entry.teamColour}20`, color: entry.teamColour } as React.CSSProperties}
                  >
                    {entry.teamName}
                  </span>
                </td>
                <td className="py-4 font-display text-heading-md text-accent tabular-nums">{entry.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 text-center">
        <Button variant="outline" size="md" asChild>
          <Link href="/championship/drivers" className="flex items-center gap-2">
            Full Driver Standings
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
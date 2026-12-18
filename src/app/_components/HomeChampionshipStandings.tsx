"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard, GlassLink, GlassPositionBadge } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface DriverStanding {
  position: number;
  driver: {
    id: string;
    firstName: string;
    lastName: string;
    number: number;
    team: { id: string; name: string; colour: string };
    nationality: string;
  };
  points: number;
  wins: number;
}

interface HomeChampionshipStandingsProps {
  standings: DriverStanding[];
}

export function HomeChampionshipStandings({ standings }: HomeChampionshipStandingsProps) {
  const standingsRef = useRef<HTMLDivElement>(null);
  const top5 = standings.slice(0, 5);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: standingsRef.current,
        start: "top 75%",
        onEnter: () => {
          gsap.fromTo(".standing-row", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: "expo.out" });
          gsap.fromTo(".standing-header", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out" });
        },
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <Container size="2xl" ref={standingsRef}>
      <div className="flex items-end justify-between mb-8">
        <div>
          <SplitText text="CHAMPIONSHIP STANDINGS" as="h2" className="font-display-bold text-display-md text-primary mb-2 standing-header" split="words" stagger={0.08} />
          <p className="text-body text-secondary">Top 5 drivers in the 2024 championship</p>
        </div>
        <GlassLink
          variant="ghost"
          size="md"
          href="/championship"
          rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
          className="whitespace-nowrap"
        >
          View Full Standings
        </GlassLink>
      </div>

      <GlassCard className="overflow-hidden" padding="none">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-6 py-4 text-micro font-medium text-secondary uppercase tracking-wider border-b border-border-hairline standing-header">
          <div className="w-10 text-center">POS</div>
          <div>DRIVER</div>
          <div className="text-center hidden sm:block">TEAM</div>
          <div className="text-center w-20 font-mono-tabular">PTS</div>
          <div className="text-center w-16 font-mono-tabular">WINS</div>
        </div>

        <div className="divide-y divide-border-hairline">
          {top5.map((standing) => (
            <div
              key={standing.driver.id}
              className="standing-row grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 px-6 py-4 items-center transition-colors duration-fast hover:bg-white/3"
              style={{ opacity: 0, transform: "translateX(-30px)" }}
            >
              <div className="relative w-10">
                <GlassPositionBadge
                  position={standing.position}
                  podium
                  size="sm"
                  className="flex items-center justify-center"
                >
                  {standing.position}
                </GlassPositionBadge>
              </div>

              <div className="flex items-center gap-4 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[var(--team-accent)]/20 flex items-center justify-center shrink-0" style={{ "--team-accent": standing.driver.team.colour } as React.CSSProperties}>
                  <span className="font-display-bold text-sm text-[var(--team-accent)] font-mono-tabular">
                    {standing.driver.number}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-display-bold text-body text-primary truncate">
                    {standing.driver.firstName} {standing.driver.lastName}
                  </p>
                  <p className="text-micro text-secondary font-mono-tabular">{standing.driver.nationality}</p>
                </div>
              </div>

              <div className="text-center hidden sm:block">
                <span className="font-medium text-body-sm text-secondary">{standing.driver.team.name}</span>
              </div>

              <div className="text-center w-20 font-mono-tabular font-display-bold text-heading-md text-primary">
                {standing.points}
              </div>

              <div className="text-center w-16 font-mono-tabular font-display-bold text-heading-md text-accent-secondary">
                {standing.wins}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </Container>
  );
}
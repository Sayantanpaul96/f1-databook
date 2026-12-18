"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
// import Link from "next/link"; // unused
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard, GlassLink, GlassBadge } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Team {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  drivers: string[];
  stats: { titles: number; wins: number; podiums: number; poles: number };
}

interface HomeFeaturedTeamsProps {
  teams: Team[];
}

export function HomeFeaturedTeams({ teams }: HomeFeaturedTeamsProps) {
  const teamsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: teamsRef.current,
        start: "top 75%",
        onEnter: () => gsap.fromTo(".team-card", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: "expo.out" }),
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <Container size="2xl" ref={teamsRef}>
      <div className="flex items-end justify-between mb-12">
        <div>
          <SplitText text="FEATURED TEAMS" as="h2" className="font-display-bold text-display-md text-primary mb-2" split="words" stagger={0.08} />
          <p className="text-body text-secondary">The constructors fighting for glory in 2024</p>
        </div>
        <GlassLink
          variant="ghost"
          size="md"
          href="/teams"
          rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
          className="whitespace-nowrap"
        >
          View All Teams
        </GlassLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {teams.map((team) => (
          <GlassCard
            key={team.id}
            className="team-card group relative overflow-hidden"
            hover
            strong
            team={team.id}
            padding="none"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <div
                className="absolute inset-0 bg-gradient-to-br from-transparent to-[var(--team-accent)]/10"
              />
              <div className="absolute inset-0 flex items-end justify-center p-6 pointer-events-none">
                <div className="font-display-bold text-6xl font-light text-primary/10 group-hover:text-primary/30 transition-colors duration-500">
                  {team.name.toUpperCase()}
                </div>
              </div>
              <div className="relative h-full w-full bg-gradient-to-br from-obsidian-800 to-obsidian-900">
                <div className="absolute inset-0 flex items-center justify-center text-primary/5 font-display-bold text-8xl font-light">
                  {team.name.slice(0, 3).toUpperCase()}
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-[var(--team-accent)]/20 flex items-center justify-center">
                  <span className="font-display-bold text-xl text-[var(--team-accent)]">
                    {team.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-display-bold text-heading-md text-primary">{team.name}</h3>
                  <p className="text-body-sm text-secondary">{team.fullName}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {team.drivers.map((driver) => (
                  <GlassBadge
                    key={driver}
                    variant="team"
                    size="sm"
                    team={team.id}
                  >
                    {driver}
                  </GlassBadge>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border-hairline">
                <div className="text-center">
                  <div className="font-display-bold text-heading-lg text-primary">{team.stats.titles}</div>
                  <div className="text-micro text-secondary">Titles</div>
                </div>
                <div className="text-center">
                  <div className="font-display-bold text-heading-lg text-primary">{team.stats.wins}</div>
                  <div className="text-micro text-secondary">Wins</div>
                </div>
                <div className="text-center">
                  <div className="font-display-bold text-heading-lg text-primary">{team.stats.podiums}</div>
                  <div className="text-micro text-secondary">Podiums</div>
                </div>
                <div className="text-center">
                  <div className="font-display-bold text-heading-lg text-primary">{team.stats.poles}</div>
                  <div className="text-micro text-secondary">Poles</div>
                </div>
              </div>
              <GlassLink
                variant="team"
                size="sm"
                team={team.id}
                className="mt-4 w-full text-center"
                href={`/teams/${team.id}`}
              >
                View Team
              </GlassLink>
            </div>
          </GlassCard>
        ))}
      </div>
    </Container>
  );
}
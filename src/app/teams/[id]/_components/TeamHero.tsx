"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard, GlassLink, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import Image from "next/image";
import { ChevronRight } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  country: string;
  countryCode?: string;
  colour: string;
  secondaryColour?: string;
  logoUrl?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  chassis: string;
  powerUnit: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

interface TeamHeroProps {
  team: Team;
}

export function TeamHero({ team }: TeamHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      tl.to(hero, {
        clipPath: "inset(0 0% 0 0)",
        duration: 1.5,
        ease: "expo.out",
      })
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 60, rotateX: -15 },
          { opacity: 1, y: 0, rotateX: 0, duration: 1.2 },
          "-=0.8"
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1 },
          "-=0.6"
        )
        .fromTo(
          Array.from(statsRef.current?.children || []),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" },
          "-=0.4"
        )
        .fromTo(
          detailsRef.current,
          { opacity: 0, x: 30 },
          { opacity: 1, x: 0, duration: 0.8, ease: "expo.out" },
          "-=0.2"
        );

      // Parallax background
      gsap.to(hero, {
        backgroundPosition: "50% 100%",
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  const stats = [
    { label: "Championships", value: team.championships },
    { label: "Race Wins", value: team.wins },
    { label: "Podium Finishes", value: team.podiums },
    { label: "Pole Positions", value: team.poles },
  ];

  return (
    <section
      ref={heroRef}
      className="relative min-h-[60vh] flex items-end overflow-hidden"
      style={{
        clipPath: "inset(0 100% 0 0)",
        background: `
          radial-gradient(ellipse 60% 40% at 20% 0%, rgba(245, 34, 50, 0.1) 0%, transparent 60%),
          radial-gradient(ellipse 50% 30% at 80% 100%, ${team.colour}15 0%, transparent 50%),
          var(--color-bg-main)
        `,
      } as React.CSSProperties}
      aria-labelledby="team-hero-title"
    >
      <div className="absolute inset-0 z-0">
        <div className="relative h-full w-full">
          {team.logoUrl && (
            <Image
              src={team.logoUrl}
              alt={`${team.name} logo`}
              fill
              className="object-contain opacity-5 pointer-events-none"
              sizes="100vw"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent" />
        </div>
      </div>

      <div className="relative z-10 w-full px-4 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 items-end">
            {/* Team Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-6">
                <GlassBadge variant="default" size="md">
                  {team.country}
                </GlassBadge>
                {team.logoUrl && (
                  <div className="w-20 h-20 md:w-24 md:h-24 relative">
                    <Image
                      src={team.logoUrl}
                      alt={`${team.name} logo`}
                      fill
                      className="object-contain filter drop-shadow-[0_0_20px_rgba(0,0,0,0.3)]"
                      sizes="96px"
                    />
                  </div>
                )}
              </div>

              <h1
                ref={titleRef}
                id="team-hero-title"
                className="font-display-bold text-display-2xl md:text-display-3xl text-primary mb-6"
                style={{ opacity: 0, transform: "translateY(60px) rotateX(-15deg)" }}
              >
                {team.name}
              </h1>

              <p
                ref={subtitleRef}
                className="text-body-lg md:text-heading-sm text-secondary max-w-2xl mb-8"
                style={{ opacity: 0, transform: "translateY(40px)" }}
              >
                {team.fullName}
              </p>

              {/* Key Stats */}
              <div
                ref={statsRef}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-border-hairline"
                style={{ opacity: 0, transform: "translateY(30px)" }}
              >
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="font-display-bold text-display-md text-primary tabular-nums">{stat.value}</div>
                    <div className="text-micro text-secondary uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Details */}
            <div
              ref={detailsRef}
              className="lg:col-span-1 space-y-4 text-left"
              style={{ opacity: 0, transform: "translateX(30px)" }}
            >
              <GlassCard className="p-6" padding="none" hover>
                <h3 className="text-label font-semibold uppercase tracking-wider text-secondary mb-4">Team Information</h3>
                <dl className="space-y-3 text-body-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Base</dt>
                    <dd className="font-medium text-primary">{team.base}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">First Entry</dt>
                    <dd className="font-mono-tabular font-medium text-primary">{team.firstEntry}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Chassis</dt>
                    <dd className="font-medium text-primary">{team.chassis}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-secondary">Power Unit</dt>
                    <dd className="font-medium text-primary">{team.powerUnit}</dd>
                  </div>
                  {team.technicalDirector && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-secondary">Technical Director</dt>
                      <dd className="font-medium text-primary">{team.technicalDirector}</dd>
                    </div>
                  )}
                  {team.teamPrincipal && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-secondary">Team Principal</dt>
                      <dd className="font-medium text-primary">{team.teamPrincipal}</dd>
                    </div>
                  )}
                </dl>
              </GlassCard>

              {team.website && (
                <GlassLink
                  variant="team"
                  size="md"
                  team={team.id}
                  className="w-full text-center py-3"
                  href={team.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official Website
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </GlassLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImageReveal } from "@/components/animations/ImageReveal";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  country: string;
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

  useEffect(() => {
    const hero = heroRef.current;
    const title = titleRef.current;
    const subtitle = subtitleRef.current;
    const stats = statsRef.current;
    if (!hero || !title || !subtitle || !stats) return;

    const ctx = gsap.context(() => {
      // Animate title - split text manually
      const titleText = title.textContent || "";
      title.innerHTML = titleText
        .split("")
        .map((char) => `<span style="display: inline-block;">${char === " " ? "&nbsp;" : char}</span>`)
        .join("");
      const titleChars = title.querySelectorAll("span");
      gsap.from(titleChars, {
        opacity: 0,
        y: 50,
        rotationX: -90,
        duration: 1,
        ease: "power3.out",
        stagger: 0.02,
      });

      // Animate subtitle
      const subtitleText = subtitle.textContent || "";
      subtitle.innerHTML = subtitleText
        .split(" ")
        .map((word) => `<span style="display: inline-block;">${word}</span>`)
        .join(" ");
      const subtitleWords = subtitle.querySelectorAll("span");
      gsap.from(subtitleWords, {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.3,
        stagger: 0.1,
      });

      // Animate stats
      gsap.from(stats.children, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        delay: 0.6,
        stagger: 0.1,
      });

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

  return (
    <section
      ref={heroRef}
      className="relative min-h-[60vh] flex items-end overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${team.colour}15, ${team.secondaryColour || team.colour}15)`,
        backgroundImage: team.logoUrl
          ? `url(${team.logoUrl}), linear-gradient(135deg, ${team.colour}15, ${team.secondaryColour || team.colour}15)`
          : `linear-gradient(135deg, ${team.colour}15, ${team.secondaryColour || team.colour}15)`,
        backgroundSize: team.logoUrl ? "60%, cover" : "cover",
        backgroundPosition: "center 20%, center",
        backgroundRepeat: "no-repeat",
      } as React.CSSProperties}
    >
      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to top, ${team.colour}40 0%, transparent 60%)`,
        } as React.CSSProperties}
      />

      {/* Team color accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{ background: `linear-gradient(90deg, ${team.colour}, ${team.secondaryColour || team.colour})` } as React.CSSProperties}
      />

      <div className="relative z-10 w-full px-4 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8 items-end">
            {/* Team Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-4 mb-6">
                <span
                  className="px-4 py-1.5 text-sm font-semibold uppercase tracking-wider rounded"
                  style={{ background: team.colour, color: "#000" } as React.CSSProperties}
                >
                  {team.country}
                </span>
                {team.logoUrl && (
                  <ImageReveal
                    src={team.logoUrl}
                    alt={`${team.name} logo`}
                    width={80}
                    height={80}
                    className="w-20 h-20 md:w-24 md:h-24 object-contain filter drop-shadow-[0_0_20px_rgba(0,0,0,0.3)]"
                  />
                )}
              </div>

              <h1
                ref={titleRef}
                className="text-display-lg md:text-display-xl font-heading font-black tracking-tight text-foreground mb-4"
              >
                {team.name}
              </h1>

              <p
                ref={subtitleRef}
                className="text-lg md:text-xl text-muted-foreground max-w-2xl"
              >
                {team.fullName}
              </p>

              {/* Key Stats */}
              <div
                ref={statsRef}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-border"
              >
                <StatItem label="Championships" value={team.championships} colour={team.colour} />
                <StatItem label="Race Wins" value={team.wins} colour={team.colour} />
                <StatItem label="Podiums" value={team.podiums} colour={team.colour} />
                <StatItem label="Pole Positions" value={team.poles} colour={team.colour} />
              </div>
            </div>

            {/* Team Details */}
            <div className="lg:col-span-1 space-y-4 text-right lg:text-left">
              <div className="bg-surface/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  Team Information
                </h3>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Base</dt>
                    <dd className="text-foreground font-medium text-right lg:text-left">{team.base}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">First Entry</dt>
                    <dd className="text-foreground font-medium text-right lg:text-left">{team.firstEntry}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Chassis</dt>
                    <dd className="text-foreground font-medium text-right lg:text-left">{team.chassis}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Power Unit</dt>
                    <dd className="text-foreground font-medium text-right lg:text-left">{team.powerUnit}</dd>
                  </div>
                  {team.technicalDirector && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Technical Director</dt>
                      <dd className="text-foreground font-medium text-right lg:text-left">{team.technicalDirector}</dd>
                    </div>
                  )}
                  {team.teamPrincipal && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground">Team Principal</dt>
                      <dd className="text-foreground font-medium text-right lg:text-left">{team.teamPrincipal}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {team.website && (
                <a
                  href={team.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-3 px-6 rounded-lg font-semibold text-center transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${team.colour}, ${team.secondaryColour || team.colour})`,
                    color: "#000",
                  } as React.CSSProperties}
                >
                  Official Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatItem({ label, value, colour }: { label: string; value: number; colour: string }) {
  return (
    <div className="text-center">
      <div
        className="text-3xl md:text-4xl font-heading font-black tracking-tight mb-1"
        style={{ color: colour } as React.CSSProperties}
      >
        {value}
      </div>
      <div className="text-sm text-muted-foreground uppercase tracking-wider">{label}</div>
    </div>
  );
}
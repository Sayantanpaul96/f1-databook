"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number;
  corners: number;
  laps: number;
  type: "street" | "road" | "permanent";
  imageUrl?: string;
  firstGP: number;
  totalRaces: number;
  altitude: number;
  drsZones: number;
  fastestLap?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  mapUrl?: string;
  layoutDescription?: string;
}

interface CircuitHeroProps {
  circuit: Circuit;
}

export function CircuitHero({ circuit }: CircuitHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const title = titleRef.current;
    const stats = statsRef.current;
    if (!hero || !title) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        // Title animation
        gsap.from(title.querySelectorAll(".split-line"), {
          opacity: 0,
          y: 50,
          duration: 1,
          ease: "power3.out",
          stagger: 0.15,
        });

        // Stats animation
        if (stats) {
          gsap.from(stats.querySelectorAll(".stat-item"), {
            opacity: 0,
            y: 30,
            duration: 0.8,
            ease: "power3.out",
            stagger: 0.1,
            delay: 0.5,
          });
        }

        // Parallax on scroll
        gsap.to(hero.querySelector(".hero-bg"), {
          yPercent: 30,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, hero);

    return () => ctx.revert();
  }, []);

  const getTypeLabel = (type: Circuit["type"]) => {
    switch (type) {
      case "street": return "Street Circuit";
      case "road": return "Road Course";
      default: return "Permanent Circuit";
    }
  };

  return (
    <section ref={heroRef} className="relative min-h-[60vh] md:min-h-[70vh] flex items-end overflow-hidden">
      {/* Background Image */}
      <div className="hero-bg absolute inset-0 -z-10">
        {circuit.imageUrl ? (
          <img
            src={circuit.imageUrl}
            alt={circuit.fullName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface via-background to-background" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
      </div>

      {/* Content */}
      <Container size="2xl">
        <div className="w-full py-16 md:py-24">
          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 mb-6" ref={statsRef}>
            <Flag code={circuit.countryCode} size="lg" className="drop-shadow-lg" />
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-background/80 border border-border/50 rounded-full text-sm font-medium text-foreground">
                {getTypeLabel(circuit.type)}
              </span>
              <span className="px-3 py-1 bg-background/80 border border-border/50 rounded-full text-sm font-medium text-foreground">
                {circuit.firstGP}–Present
              </span>
              <span className="px-3 py-1 bg-background/80 border border-border/50 rounded-full text-sm font-medium text-foreground">
                {circuit.totalRaces} Races
              </span>
            </div>
          </div>

          {/* Title */}
          <div ref={titleRef} className="mb-6">
            <h1 className="text-display-md md:text-display-lg lg:text-display-xl font-heading font-black tracking-tight text-foreground split-text">
              {circuit.name}
            </h1>
            {circuit.fullName !== circuit.name && (
              <p className="text-lg md:text-xl text-muted-foreground mt-2 split-text">
                {circuit.fullName}
              </p>
            )}
          </div>

          {/* Location */}
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-8 split-text">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {circuit.city}, {circuit.country}
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {circuit.altitude}m altitude
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {circuit.laps} laps · {circuit.length.toFixed(3)} km
            </span>
          </div>

          {/* Key Stats */}
          <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-4" role="list">
            <StatItem label="Length" value={`${circuit.length.toFixed(3)} km`} />
            <StatItem label="Corners" value={circuit.corners.toString()} />
            <StatItem label="Laps" value={circuit.laps.toString()} />
            <StatItem label="Race Distance" value={`${(circuit.length * circuit.laps).toFixed(3)} km`} />
            <StatItem label="First GP" value={circuit.firstGP.toString()} />
            <StatItem label="Total Races" value={circuit.totalRaces.toString()} />
            <StatItem label="DRS Zones" value={circuit.drsZones.toString()} />
            <StatItem label="Circuit Type" value={getTypeLabel(circuit.type)} />
          </div>
        </div>
      </Container>
    </section>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-item p-4 bg-background/60 backdrop-blur-sm border border-border/30 rounded-xl">
      <div className="text-2xl md:text-3xl font-heading font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}
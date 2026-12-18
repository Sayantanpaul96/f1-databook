"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard, GlassLink, GlassCircuitTypeBadge } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { ChevronRight, MapPin, Flag as FlagIcon } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Circuit {
  id: string;
  name: string;
  circuitShortName: string;
  country: string;
  countryCode: string;
  location: string;
  characteristics: {
    length: number;
    turns: number;
  };
  type: "permanent" | "street" | "road";
}

interface HomeSelectedCircuitsProps {
  circuits: Circuit[];
}

export function HomeSelectedCircuits({ circuits }: HomeSelectedCircuitsProps) {
  const circuitsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: circuitsRef.current,
        start: "top 75%",
        onEnter: () => gsap.fromTo(".circuit-card", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" }),
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <Container size="2xl" ref={circuitsRef}>
      <div className="flex items-end justify-between mb-12">
        <div>
          <SplitText text="SELECTED CIRCUITS" as="h2" className="font-display-bold text-display-md text-primary mb-2" split="words" stagger={0.08} />
          <p className="text-body text-secondary">Iconic venues on the 2024 calendar</p>
        </div>
        <GlassLink
          variant="ghost"
          size="md"
          href="/circuits"
          rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
          className="whitespace-nowrap"
        >
          All Circuits
        </GlassLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {circuits.map((circuit) => (
          <GlassCard
            key={circuit.id}
            className="circuit-card group relative overflow-hidden flex flex-col"
            hover
            strong
            padding="none"
          >
            <div className="relative aspect-video overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-900/40 to-transparent" />
              <div className="absolute inset-0 flex items-end p-6">
                <GlassCircuitTypeBadge type={circuit.type} size="md" />
              </div>
              <div className="relative h-full w-full bg-gradient-to-br from-obsidian-800 to-obsidian-900 flex items-center justify-center">
                <div className="text-center p-4 pointer-events-none">
                  <p className="font-display-bold text-4xl font-light text-primary/10 group-hover:text-primary/30 transition-colors duration-500">
                    {circuit.circuitShortName.toUpperCase()}
                  </p>
                  <p className="text-micro text-secondary mt-1">{circuit.country}</p>
                </div>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-label text-accent-primary mb-1">{circuit.circuitShortName} Grand Prix</p>
              <h3 className="font-display-bold text-heading-md text-primary mb-4">{circuit.name}</h3>
              <div className="flex flex-wrap gap-4 text-body-sm text-secondary font-mono-tabular mb-4">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {circuit.characteristics.length.toFixed(3)} km
                </span>
                <span className="flex items-center gap-1">
                  <FlagIcon className="h-3.5 w-3.5" />
                  {circuit.characteristics.turns} corners
                </span>
              </div>
              <GlassLink
                variant="outline"
                size="sm"
                href={`/circuits/${circuit.id}`}
                className="mt-auto w-full text-center"
              >
                View Circuit
              </GlassLink>
            </div>
          </GlassCard>
        ))}
      </div>
    </Container>
  );
}
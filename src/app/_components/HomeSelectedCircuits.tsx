"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { SplitText } from "@/components/animations/SplitText";
import { Button } from "@/components/ui/Button";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import { ChevronRight, MapPin, Flag as FlagIcon } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Circuit {
  id: string;
  name: string;
  circuit_short_name: string;
  country_name: string;
  country_code: string;
  location: string;
  characteristics: {
    length: number;
    turns: number;
  };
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
    <div ref={circuitsRef}>
      <div className="flex items-end justify-between mb-12">
        <div>
          <SplitText text="SELECTED CIRCUITS" as="h2" className="font-display text-display-md text-primary mb-2" split="words" stagger={0.08} />
          <p className="text-body text-secondary">Iconic venues on the 2024 calendar</p>
        </div>
        <Button variant="ghost" size="md" asChild>
          <Link href="/circuits" className="flex items-center gap-2">
            All Circuits
            <ChevronRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {circuits.map((circuit, index) => (
          <article
            key={circuit.id}
            className="circuit-card group relative overflow-hidden rounded-xl bg-surface border border-default transition-all duration-500 hover:border-accent/50 hover:shadow-lg"
            style={{ opacity: 0, transform: "translateY(40px)" }}
          >
            <div className="relative aspect-video overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute inset-0 flex items-end p-6">
                <Flag code={circuit.country_code} size="md" variant="rectangle" showLabel />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-graphite to-charcoal flex items-center justify-center">
                <div className="text-center p-4">
                  <p className="font-display text-4xl font-light text-primary/20">{circuit.circuit_short_name.toUpperCase()}</p>
                  <p className="text-micro text-secondary mt-1">{circuit.country_name}</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-label text-accent mb-1">{circuit.circuit_short_name} Grand Prix</p>
              <h3 className="font-display text-heading-md text-primary mb-2">{circuit.name}</h3>
              <div className="flex flex-wrap gap-4 text-body-sm text-secondary font-mono">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {circuit.characteristics.length.toFixed(3)} km
                </span>
                <span className="flex items-center gap-1">
                  <FlagIcon className="h-3.5 w-3.5" />
                  {circuit.characteristics.turns} corners
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
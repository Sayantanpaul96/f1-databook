"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard } from "@/components/ui";
import { Container } from "@/components/ui/Container";

gsap.registerPlugin(ScrollTrigger);

interface HomeSeasonStatsProps {
  stats: Array<{ value: number; label: string; prefix?: string; suffix?: string }>;
}

export function HomeSeasonStats({ stats }: HomeSeasonStatsProps) {
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: statsRef.current,
        start: "top 80%",
        onEnter: () => gsap.to(".stat-counter", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" }),
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <Container size="2xl" ref={statsRef}>
      <div className="text-center mb-12">
        <SplitText text="SEASON OVERVIEW" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
        <p className="text-body text-secondary max-w-2xl mx-auto">Key statistics for the 2024 Formula 1 World Championship season</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <GlassCard
            key={`${stat.label}-${index}`}
            padding="lg"
            hover
            className="relative stat-counter group"
            style={{ opacity: 0, transform: "translateY(20px)" }}
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-primary/50 to-transparent" />
            <div className="text-center">
              <div className="font-display-bold text-display-md text-primary mb-2 tabular-nums">
                <span className="text-accent-primary">{stat.prefix ?? ""}</span>
                {stat.value}
                <span className="text-accent-secondary">{stat.suffix ?? ""}</span>
              </div>
              <div className="font-display text-heading-sm text-secondary text-uppercase tracking-wide">
                {stat.label}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </Container>
  );
}
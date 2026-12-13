"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { CounterGroup } from "@/components/animations/Counter";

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
    <div ref={statsRef}>
      <div className="text-center mb-12">
        <SplitText text="SEASON OVERVIEW" as="h2" className="font-display text-display-md text-primary mb-4" split="words" stagger={0.08} />
        <p className="text-body text-secondary max-w-2xl mx-auto">Key statistics for the 2024 Formula 1 World Championship season</p>
      </div>
      <CounterGroup
        counters={stats}
        columns={4}
        gap="lg"
        stagger={0.15}
      />
    </div>
  );
}
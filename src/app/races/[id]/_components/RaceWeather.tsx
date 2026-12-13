"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Card } from "@/components/ui/Card";
import type { RaceSession } from "@/server/services/races";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

interface RaceWeatherProps {
  race: RaceSession;
}

export function RaceWeather({ race }: RaceWeatherProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(card.querySelectorAll(".weather-row"), {
          opacity: 0,
          x: 20,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
          },
        });
      }
    }, card);

    return () => ctx.revert();
  }, []);

  if (!race.weather) {
    return (
      <Card ref={cardRef} variant="default" className="text-center py-8">
        <p className="text-muted-foreground">Weather data not available</p>
      </Card>
    );
  }

  return (
    <Card ref={cardRef} variant="default">
      <div className="px-6 py-4 border-b border-border/50">
        <h2 className="text-lg font-heading font-bold text-foreground">Weather Conditions</h2>
      </div>
      <div className="p-6 space-y-4">
        <div className="weather-row flex justify-between items-center py-2 border-b border-border/30">
          <span className="text-sm text-muted-foreground">Air Temperature</span>
          <span className="font-mono font-semibold text-foreground">{race.weather.airTemp}°C</span>
        </div>
        <div className="weather-row flex justify-between items-center py-2 border-b border-border/30">
          <span className="text-sm text-muted-foreground">Track Temperature</span>
          <span className="font-mono font-semibold text-foreground">{race.weather.trackTemp}°C</span>
        </div>
        <div className="weather-row flex justify-between items-center py-2 border-b border-border/30">
          <span className="text-sm text-muted-foreground">Humidity</span>
          <span className="font-mono font-semibold text-foreground">{race.weather.humidity}%</span>
        </div>
        <div className="weather-row flex justify-between items-center py-2">
          <span className="text-sm text-muted-foreground">Condition</span>
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
            race.weather.condition === "Wet"
              ? "bg-blue-500/20 text-blue-400"
              : "bg-green-500/20 text-green-400"
          }`}>
            <span className={`w-2 h-2 rounded-full ${race.weather.condition === "Wet" ? "bg-blue-400" : "bg-green-400"}`} />
            {race.weather.condition}
          </span>
        </div>
      </div>
    </Card>
  );
}
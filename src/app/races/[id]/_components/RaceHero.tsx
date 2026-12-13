"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Flag } from "@/components/ui/Flag";
import { Container, Section } from "@/components/ui/Container";
import type { RaceSession } from "@/server/services/races";

if (typeof window !== "undefined") {
  gsap.registerPlugin();
}

interface RaceHeroProps {
  race: RaceSession;
}

export function RaceHero({ race }: RaceHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(hero.querySelectorAll(".animate-in"), {
          opacity: 0,
          y: 30,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.1,
        });
      }
    }, hero);

    return () => ctx.revert();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const winner = race.results[0];
  const fastestLap = race.fastestLap;
  const pole = race.polePosition;

  return (
    <Section ref={heroRef} paddingY="xl" background="gradient" className="relative overflow-hidden">
      <Container size="2xl">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left: Race Info */}
          <div className="space-y-6 animate-in">
            <div className="flex items-center gap-4 flex-wrap">
              <Flag code={getCountryCode(race.country)} size="lg" className="flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-accent uppercase tracking-wider">
                  Round {race.round} · {race.year} Season
                </p>
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mt-1">
                  {race.officialName}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>{formatDate(race.date)}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{race.circuit}, {race.location}, {race.country}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{race.totalLaps} laps · {race.raceDistance.toLocaleString()} km</span>
              </div>
            </div>

            {/* Winner Info */}
            {winner && (
              <div className="flex items-center gap-4 p-4 bg-surface rounded-2xl border border-border/50 animate-in">
                <div className="w-16 h-16 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-heading font-black text-accent">
                    1
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Race Winner</p>
                  <h3 className="text-xl font-heading font-bold text-foreground">{winner.driverName}</h3>
                  <p className="text-sm text-muted-foreground">{winner.teamName}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Gap</p>
                  <p className="font-mono font-semibold text-foreground">{winner.gap}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Key Stats */}
          <div className="space-y-4 animate-in">
            <div className="grid grid-cols-2 gap-4">
              {pole && (
                <div className="p-4 bg-surface rounded-2xl border border-border/50 text-center">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Pole Position</p>
                  <p className="font-heading font-bold text-foreground">{pole.driver}</p>
                  <p className="text-sm text-muted-foreground">{pole.team}</p>
                </div>
              )}
              {fastestLap && (
                <div className="p-4 bg-surface rounded-2xl border border-border/50 text-center">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Fastest Lap</p>
                  <p className="font-heading font-bold text-foreground">{fastestLap.driver}</p>
                  <p className="text-sm text-muted-foreground">{fastestLap.team}</p>
                  <p className="font-mono text-sm text-accent mt-1">
                    {formatLapTime(fastestLap.time)} (Lap {fastestLap.lap})
                  </p>
                </div>
              )}
              {race.weather && (
                <div className="p-4 bg-surface rounded-2xl border border-border/50 text-center">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Weather</p>
                  <p className="font-heading font-bold text-foreground capitalize">{race.weather.condition}</p>
                  <p className="text-sm text-muted-foreground">Air: {race.weather.airTemp}°C · Track: {race.weather.trackTemp}°C</p>
                </div>
              )}
              <div className="p-4 bg-surface rounded-2xl border border-border/50 text-center">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Race Status</p>
                <p className="font-heading font-bold text-foreground">
                  {race.safetyCars > 0 || race.redFlags > 0 ? "Interrupted" : "Clean Race"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {race.safetyCars > 0 && `${race.safetyCars} Safety Car`}{race.safetyCars > 0 && race.redFlags > 0 ? " · " : ""}
                  {race.redFlags > 0 && `${race.redFlags} Red Flag`}
                </p>
              </div>
            </div>

            {/* Podium */}
            <div className="p-4 bg-surface rounded-2xl border border-border/50">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">Podium</p>
              <div className="flex items-end justify-center gap-4">
                {race.results.slice(0, 3).map((driver, i) => (
                  <div key={driver.driverId} className="flex flex-col items-center">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center font-heading font-black text-white ${
                      i === 0 ? "bg-yellow-400" : i === 1 ? "bg-gray-300 text-gray-700" : "bg-amber-700"
                    } ${i === 0 ? "scale-110 -mt-4" : ""}`}>
                      {i + 1}
                    </div>
                    <p className="text-sm font-medium text-foreground mt-2 text-center max-w-[80px] truncate">
                      {driver.driverName.split(" ").pop()}
                    </p>
                    <p className="text-xs text-muted-foreground text-center max-w-[80px] truncate">
                      {driver.teamName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(3);
  return `${minutes}:${seconds.padStart(6, "0")}`;
}

function getCountryCode(country: string): string {
  const codes: Record<string, string> = {
    "Bahrain": "BH",
    "Saudi Arabia": "SA",
    "Australia": "AU",
    "Azerbaijan": "AZ",
    "Miami": "US",
    "United States": "US",
    "Emilia-Romagna": "IT",
    "Italy": "IT",
    "Monaco": "MC",
    "Spain": "ES",
    "Canada": "CA",
    "Austria": "AT",
    "Great Britain": "GB",
    "United Kingdom": "GB",
    "Hungary": "HU",
    "Belgium": "BE",
    "Netherlands": "NL",
    "Singapore": "SG",
    "Japan": "JP",
    "Qatar": "QA",
    "Mexico": "MX",
    "Brazil": "BR",
    "Las Vegas": "US",
    "Abu Dhabi": "AE",
    "United Arab Emirates": "AE",
    "China": "CN",
    "Turkey": "TR",
    "France": "FR",
    "Germany": "DE",
    "Portugal": "PT",
    "Russia": "RU",
    "South Korea": "KR",
    "India": "IN",
    "Malaysia": "MY",
  };
  return codes[country] || "XX";
}
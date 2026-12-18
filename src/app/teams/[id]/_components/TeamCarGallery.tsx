"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassButton, GlassBadge, GlassTabs } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";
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

const TEAM_CARS: Record<string, Array<{
  year: number;
  name: string;
  image?: string;
  description: string;
  wins: number;
  poles: number;
  podiums: number;
  championships: boolean;
  livery: {
    primary: string;
    secondary: string;
    accent?: string;
  };
}>> = {
  "mercedes": [
    { year: 2024, name: "W15", description: "First ground-effect era car, struggled with bouncing", wins: 4, poles: 1, podiums: 12, championships: false, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2023, name: "W14", description: "Zero sidepod concept continued, difficult season", wins: 0, poles: 1, podiums: 2, championships: false, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2022, name: "W13", description: "First ground-effect car, severe porpoising issues", wins: 1, poles: 0, podiums: 5, championships: false, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2021, name: "W12", description: "Last of V6 hybrid era, epic title battle", wins: 9, poles: 9, podiums: 28, championships: false, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2020, name: "W11", description: "Dual-axis steering (DAS), dominant season", wins: 13, poles: 15, podiums: 25, championships: true, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2019, name: "W10", description: "Sixth consecutive double championship", wins: 15, poles: 10, podiums: 32, championships: true, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 2014, name: "W05", description: "First V6 hybrid era car, began dominance", wins: 16, poles: 18, podiums: 31, championships: true, livery: { primary: "#00D2BE", secondary: "#006F62", accent: "#FFFFFF" } },
    { year: 1955, name: "W196", description: "Fangio's championship winner, streamlined bodywork", wins: 9, poles: 8, podiums: 17, championships: true, livery: { primary: "#FFFFFF", secondary: "#000000", accent: "#C0C0C0" } },
  ],
  "red-bull-racing": [
    { year: 2024, name: "RB20", description: "Evolution of dominant RB19, continued success", wins: 9, poles: 8, podiums: 18, championships: true, livery: { primary: "#1E41FF", secondary: "#FFB800", accent: "#FFFFFF" } },
    { year: 2023, name: "RB19", description: "Most dominant F1 car ever, 21/22 wins", wins: 21, poles: 14, podiums: 30, championships: true, livery: { primary: "#1E41FF", secondary: "#FFB800", accent: "#FFFFFF" } },
    { year: 2022, name: "RB18", description: "First ground-effect car, returned to winning ways", wins: 17, poles: 8, podiums: 28, championships: true, livery: { primary: "#1E41FF", secondary: "#FFB800", accent: "#FFFFFF" } },
    { year: 2021, name: "RB16B", description: "Honda's final year, Verstappen's first title", wins: 10, poles: 10, podiums: 18, championships: true, livery: { primary: "#1E41FF", secondary: "#FFB800", accent: "#FFFFFF" } },
    { year: 2013, name: "RB9", description: "Vettel's fourth title, blown diffuser mastery", wins: 13, poles: 9, podiums: 21, championships: true, livery: { primary: "#0033CC", secondary: "#FFFF00", accent: "#FFFFFF" } },
    { year: 2011, name: "RB7", description: "Dominant blown diffuser car", wins: 12, poles: 18, podiums: 27, championships: true, livery: { primary: "#0033CC", secondary: "#FFFF00", accent: "#FFFFFF" } },
    { year: 2010, name: "RB6", description: "First championship car for Red Bull", wins: 9, poles: 15, podiums: 20, championships: true, livery: { primary: "#0033CC", secondary: "#FFFF00", accent: "#FFFFFF" } },
  ],
  "ferrari": [
    { year: 2024, name: "SF-24", description: "Improved consistency, close to front", wins: 5, poles: 4, podiums: 15, championships: false, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#FFFFFF" } },
    { year: 2023, name: "SF-23", description: "Inconsistent performance, tire degradation issues", wins: 1, poles: 5, podiums: 6, championships: false, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#FFFFFF" } },
    { year: 2022, name: "F1-75", description: "Strong start, development stalled mid-season", wins: 4, poles: 9, podiums: 12, championships: false, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#FFFFFF" } },
    { year: 2004, name: "F2004", description: "Most dominant Ferrari ever, 15 wins from 18 races", wins: 15, poles: 12, podiums: 30, championships: true, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#000000" } },
    { year: 2002, name: "F2002", description: "Schumacher's fifth title, incredible reliability", wins: 15, poles: 11, podiums: 28, championships: true, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#000000" } },
    { year: 2000, name: "F1-2000", description: "Ended 21-year title drought for Ferrari", wins: 10, poles: 10, podiums: 21, championships: true, livery: { primary: "#DC143C", secondary: "#FFD700", accent: "#000000" } },
  ],
  "mclaren": [
    { year: 2024, name: "MCL38", description: "Return to winning ways, constructors' champions", wins: 6, poles: 8, podiums: 18, championships: true, livery: { primary: "#FF8700", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 2023, name: "MCL60", description: "Mid-season upgrade transformed car", wins: 0, poles: 0, podiums: 2, championships: false, livery: { primary: "#FF8700", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 2012, name: "MP4-27", description: "Fast but unreliable, Hamilton's final McLaren year", wins: 7, poles: 8, podiums: 13, championships: false, livery: { primary: "#FF8700", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 2008, name: "MP4-23", description: "Hamilton's first world championship", wins: 6, poles: 7, podiums: 12, championships: true, livery: { primary: "#FF8700", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 1998, name: "MP4/13", description: "Hakkinen's first title, Mercedes partnership begins", wins: 9, poles: 12, podiums: 17, championships: true, livery: { primary: "#FF8700", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 1988, name: "MP4/4", description: "Most dominant car ever, 15/16 wins", wins: 15, poles: 15, podiums: 25, championships: true, livery: { primary: "#FFFFFF", secondary: "#FF0000", accent: "#000000" } },
  ],
  "aston-martin": [
    { year: 2024, name: "AMR24", description: "Evolution of surprise 2023 package", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#006F62", secondary: "#2D2D2D", accent: "#00D2BE" } },
    { year: 2023, name: "AMR23", description: "Surprise front-runner, Alonso 8 podiums", wins: 0, poles: 0, podiums: 8, championships: false, livery: { primary: "#006F62", secondary: "#2D2D2D", accent: "#00D2BE" } },
    { year: 2022, name: "AMR22", description: "First Aston Martin since 1960 return", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#006F62", secondary: "#2D2D2D", accent: "#00D2BE" } },
  ],
  "alpine": [
    { year: 2024, name: "A524", description: "Difficult season, focus on 2025", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#0090FF", secondary: "#FF6B00", accent: "#FFFFFF" } },
    { year: 2022, name: "A522", description: "Strong midfield contender", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#0090FF", secondary: "#FF6B00", accent: "#FFFFFF" } },
    { year: 2006, name: "R26", description: "Alonso's first championship as Renault", wins: 8, poles: 7, podiums: 17, championships: true, livery: { primary: "#0090FF", secondary: "#FFFF00", accent: "#FFFFFF" } },
    { year: 2005, name: "R25", description: "Ended Ferrari dominance, Alonso's first title", wins: 8, poles: 6, podiums: 16, championships: true, livery: { primary: "#0090FF", secondary: "#FFFF00", accent: "#FFFFFF" } },
  ],
  "williams": [
    { year: 2024, name: "FW46", description: "New technical direction under Pat Fry", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#005AFF", secondary: "#FFFFFF", accent: "#000000" } },
    { year: 1997, name: "FW19", description: "Villeneuve's championship, Renault V10", wins: 8, poles: 12, podiums: 16, championships: true, livery: { primary: "#005AFF", secondary: "#FFFFFF", accent: "#FFD700" } },
    { year: 1996, name: "FW18", description: "Dominant car, Hill won title", wins: 12, poles: 12, podiums: 21, championships: true, livery: { primary: "#005AFF", secondary: "#FFFFFF", accent: "#FFD700" } },
    { year: 1992, name: "FW14B", description: "Active suspension masterpiece", wins: 10, poles: 15, podiums: 21, championships: true, livery: { primary: "#005AFF", secondary: "#FFFFFF", accent: "#FFD700" } },
  ],
  "rb": [
    { year: 2024, name: "VCARB 01", description: "First year as RB, strong midfield", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#1E41FF", secondary: "#FFFFFF", accent: "#FFB800" } },
    { year: 2023, name: "AT04", description: "Last year as AlphaTauri", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#2B4562", secondary: "#FFFFFF", accent: "#FFB800" } },
    { year: 2020, name: "AT01", description: "First AlphaTauri, Gasly's Monza win", wins: 1, poles: 0, podiums: 1, championships: false, livery: { primary: "#2B4562", secondary: "#FFFFFF", accent: "#FFB800" } },
    { year: 2008, name: "STR3", description: "Vettel's shock Monza win in wet", wins: 1, poles: 1, podiums: 1, championships: false, livery: { primary: "#0033CC", secondary: "#FFFF00", accent: "#FFFFFF" } },
  ],
  "sauber": [
    { year: 2024, name: "C44", description: "First year as Stake/Kick Sauber", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#00E701", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 2012, name: "C31", description: "Perez's three podiums in strong car", wins: 0, poles: 0, podiums: 3, championships: false, livery: { primary: "#00E701", secondary: "#000000", accent: "#FFFFFF" } },
    { year: 2008, name: "C27", description: "BMW Sauber, Kubica's only win", wins: 1, poles: 1, podiums: 8, championships: false, livery: { primary: "#0000CC", secondary: "#FFFFFF", accent: "#FF0000" } },
  ],
  "haas": [
    { year: 2024, name: "VF-24", description: "Improved consistency, points scorer", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#FFFFFF", secondary: "#B6B6B6", accent: "#FF0000" } },
    { year: 2022, name: "VF-22", description: "Strong start with Ferrari engine", wins: 0, poles: 1, podiums: 0, championships: false, livery: { primary: "#FFFFFF", secondary: "#B6B6B6", accent: "#FF0000" } },
    { year: 2018, name: "VF-18", description: "Best ever Haas result, 4th in Austria", wins: 0, poles: 0, podiums: 0, championships: false, livery: { primary: "#000000", secondary: "#FFFFFF", accent: "#FF0000" } },
  ],
};

interface TeamCarGalleryProps {
  team: Team;
}

export function TeamCarGallery({ team }: TeamCarGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCar, setSelectedCar] = useState<typeof TEAM_CARS[keyof typeof TEAM_CARS][0] | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "timeline">("grid");

  const cars = TEAM_CARS[team.id] || [];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll(".car-card"), {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [viewMode]);

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="flex items-center justify-between mb-12">
          <div>
            <SplitText text="CAR GALLERY" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
            <p className="text-body-lg text-secondary">Every chassis that carried the {team.name} name</p>
          </div>
          <GlassTabs
            tabs={[
              { id: "grid", label: "Grid" },
              { id: "timeline", label: "Timeline" },
            ]}
            activeTab={viewMode}
            onChange={(tabId) => setViewMode(tabId as "grid" | "timeline")}
            variant="pills"
            className="mb-0"
          />
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cars.length > 0 ? (
              cars.map((car) => (
                <CarCard
                  key={car.year}
                  car={car}
                  teamColour={team.colour}
                  teamSecondaryColour={team.secondaryColour || team.colour}
                  onClick={() => setSelectedCar(car)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-secondary">
                <p>No car data available for this team.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="relative">
            {cars.length > 0 ? (
              <>
                <div className="absolute left-8 top-0 bottom-0 w-0.5" style={{ background: team.colour } as React.CSSProperties} />
                <div className="space-y-8 pl-20">
                  {cars.map((car, index) => (
                    <TimelineCarCard
                      key={car.year}
                      car={car}
                      teamColour={team.colour}
                      teamSecondaryColour={team.secondaryColour || team.colour}
                      isLast={index === cars.length - 1}
                      onClick={() => setSelectedCar(car)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-secondary">
                <p>No car data available for this team.</p>
              </div>
            )}
          </div>
        )}

        {selectedCar && (
          <CarDetailModal
            car={selectedCar}
            teamColour={team.colour}
            teamSecondaryColour={team.secondaryColour || team.colour}
            onClose={() => setSelectedCar(null)}
          />
        )}
      </Container>
    </section>
  );
}

interface CarCardProps {
  car: typeof TEAM_CARS[keyof typeof TEAM_CARS][0];
  teamColour: string;
  teamSecondaryColour: string;
  onClick: () => void;
}

function CarCard({ car, teamColour, teamSecondaryColour, onClick }: CarCardProps) {
  const isChampion = car.championships;

  return (
    <GlassCard
      className="car-card relative overflow-hidden group cursor-pointer h-full"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-secondary": teamSecondaryColour } as React.CSSProperties}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(); }}
      tabIndex={0}
      role="button"
      aria-label={`View ${car.name} details`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />

      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${car.livery.primary}, ${car.livery.secondary})`,
        } as React.CSSProperties}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <div className="text-xs font-semibold uppercase tracking-wider mb-1">{car.year}</div>
          <h3 className="text-xl font-display-bold">{car.name}</h3>
        </div>
        {isChampion && (
          <div className="absolute top-4 right-4 flex items-center gap-1 px-3 py-1 rounded-full glass-badge-accent text-sm font-bold">
            <span aria-hidden="true">🏆</span> Champion
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="text-body-sm text-secondary line-clamp-2 mb-4">{car.description}</p>
        <div className="flex items-center justify-between pt-4 border-t border-border-hairline">
          <div className="flex items-center gap-4 text-body-sm">
            <span className="text-primary font-semibold">{car.wins} Wins</span>
            <span className="text-secondary">{car.poles} Poles</span>
            <span className="text-secondary">{car.podiums} Podiums</span>
          </div>
          <GlassButton variant="ghost" size="sm" className="px-3 py-1.5">
            View Details
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </GlassButton>
        </div>
      </div>
    </GlassCard>
  );
}

interface TimelineCarCardProps {
  car: typeof TEAM_CARS[keyof typeof TEAM_CARS][0];
  teamColour: string;
  teamSecondaryColour: string;
  isLast: boolean;
  onClick: () => void;
}

function TimelineCarCard({ car, teamColour, teamSecondaryColour, isLast, onClick }: TimelineCarCardProps) {
  const isChampion = car.championships;

  return (
    <GlassCard
      className="car-card relative group cursor-pointer"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-secondary": teamSecondaryColour } as React.CSSProperties}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(); }}
      tabIndex={0}
      role="button"
      aria-label={`View ${car.name} details`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />

      {/* Timeline dot */}
      <div className="absolute left-[-20px] top-6 w-4 h-4 rounded-full border-4 z-10 flex-shrink-0" style={{ background: teamColour, borderColor: teamColour } as React.CSSProperties} />
      {!isLast && (
        <div className="absolute left-[-18px] top-14 bottom-0 w-0.5" style={{ background: "rgba(255,255,255,0.1)" } as React.CSSProperties} />
      )}

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <GlassBadge variant="team" size="sm" teamAccent={teamColour} className="px-3 py-1">
                {car.year}
              </GlassBadge>
              <h3 className="text-xl font-display-bold text-primary">{car.name}</h3>
              {isChampion && (
                <GlassBadge variant="accent" size="sm" className="px-2 py-0.5">
                  🏆 Champion
                </GlassBadge>
              )}
            </div>
            <p className="text-body-sm text-secondary">{car.description}</p>
          </div>

          {/* Livery indicator */}
          <div className="flex-shrink-0 w-24 h-12 rounded-lg" style={{ background: `linear-gradient(135deg, ${car.livery.primary}, ${car.livery.secondary})` } as React.CSSProperties} />
        </div>

        <div className="mt-4 pt-4 border-t border-border-hairline flex items-center justify-between">
          <div className="flex items-center gap-6 text-body-sm">
            <span className="text-primary font-semibold">{car.wins} Wins</span>
            <span className="text-secondary">{car.poles} Poles</span>
            <span className="text-secondary">{car.podiums} Podiums</span>
          </div>
          <GlassButton variant="ghost" size="sm" className="px-3 py-1.5">
            View Details
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </GlassButton>
        </div>
      </div>
    </GlassCard>
  );
}

interface CarDetailModalProps {
  car: typeof TEAM_CARS[keyof typeof TEAM_CARS][0];
  teamColour: string;
  teamSecondaryColour: string;
  onClose: () => void;
}

function CarDetailModal({ car, teamColour, teamSecondaryColour, onClose }: CarDetailModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const isChampion = car.championships;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="car-modal-title"
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto" style={{ background: "var(--color-bg-main)" } as React.CSSProperties}>
        {/* Header */}
        <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${car.livery.primary}, ${car.livery.secondary})` } as React.CSSProperties}>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/80" />
          <div className="relative p-8">
            <div className="flex items-center justify-between">
              <div>
                <GlassBadge variant="team" size="md" teamAccent={teamColour} className="mb-2">
                  {car.year}
                </GlassBadge>
                <h2 id="car-modal-title" className="text-4xl font-display-bold text-white mb-2">{car.name}</h2>
                {isChampion && (
                  <GlassBadge variant="accent" size="md" className="px-4 py-1.5">
                    🏆 World Champion
                  </GlassBadge>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-12 h-12 rounded-xl glass-strong text-white hover:bg-white/10 transition-colors flex items-center justify-center"
                aria-label="Close modal"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Car visual */}
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden" style={{ background: `linear-gradient(135deg, ${car.livery.primary}, ${car.livery.secondary})` } as React.CSSProperties}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-white/10 text-6xl font-black" style={{ fontFamily: "'Anton', sans-serif" }}>
                  {car.name}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-6">
              <div>
                <h3 className="text-label font-semibold uppercase tracking-wider text-secondary mb-3">Description</h3>
                <p className="text-body-lg text-secondary leading-relaxed">{car.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 p-6 rounded-2xl" style={{ background: teamColour + "15" } as React.CSSProperties}>
                <div className="text-center">
                  <div className="text-3xl font-display-bold tabular-nums" style={{ color: teamColour } as React.CSSProperties}>{car.wins}</div>
                  <div className="text-micro text-secondary">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-display-bold tabular-nums" style={{ color: teamColour } as React.CSSProperties}>{car.poles}</div>
                  <div className="text-micro text-secondary">Poles</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-display-bold tabular-nums" style={{ color: teamColour } as React.CSSProperties}>{car.podiums}</div>
                  <div className="text-micro text-secondary">Podiums</div>
                </div>
              </div>

              <div>
                <h3 className="text-label font-semibold uppercase tracking-wider text-secondary mb-3">Livery Colors</h3>
                <div className="flex flex-wrap gap-3">
                  <LiverySwatch name="Primary" color={car.livery.primary} />
                  <LiverySwatch name="Secondary" color={car.livery.secondary} />
                  {car.livery.accent && <LiverySwatch name="Accent" color={car.livery.accent} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface LiverySwatchProps {
  name: string;
  color: string;
}

function LiverySwatch({ name, color }: LiverySwatchProps) {
  const isLight = color === "#FFFFFF" || color === "#FFD700" || color === "#FFFF00";
  return (
    <div className="flex items-center gap-3 px-4 py-2 rounded-xl border glass" style={{ borderColor: color, background: color + "15" } as React.CSSProperties}>
      <div className="w-8 h-8 rounded border" style={{ background: color, borderColor: isLight ? "#ccc" : "transparent" } as React.CSSProperties} />
      <div>
        <div className="text-body-sm font-medium text-primary">{name}</div>
        <div className="text-micro text-secondary font-mono">{color}</div>
      </div>
    </div>
  );
}
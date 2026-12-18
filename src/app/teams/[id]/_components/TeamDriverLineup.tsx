"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassTabs, GlassCard, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import { SplitText } from "@/components/animations/SplitText";
import { Container } from "@/components/ui/Container";
import { Trophy } from "lucide-react";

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

// Historical driver data for each team
const TEAM_DRIVERS_HISTORY: Record<string, Array<{
  name: string;
  number: number;
  nationality: string;
  years: string;
  wins: number;
  podiums: number;
  championships: number;
}>> = {
  "mercedes": [
    { name: "Lewis Hamilton", number: 44, nationality: "GBR", years: "2013–2024", wins: 84, podiums: 153, championships: 6 },
    { name: "Nico Rosberg", number: 6, nationality: "DEU", years: "2010–2016", wins: 23, podiums: 57, championships: 1 },
    { name: "Valtteri Bottas", number: 77, nationality: "FIN", years: "2017–2021", wins: 10, podiums: 58, championships: 0 },
    { name: "George Russell", number: 63, nationality: "GBR", years: "2022–Present", wins: 3, podiums: 16, championships: 0 },
    { name: "Michael Schumacher", number: 7, nationality: "DEU", years: "2010–2012", wins: 0, podiums: 1, championships: 0 },
  ],
  "red-bull-racing": [
    { name: "Max Verstappen", number: 1, nationality: "NLD", years: "2016–Present", wins: 61, podiums: 109, championships: 4 },
    { name: "Sebastian Vettel", number: 5, nationality: "DEU", years: "2009–2014", wins: 38, podiums: 65, championships: 4 },
    { name: "Daniel Ricciardo", number: 3, nationality: "AUS", years: "2014–2018", wins: 7, podiums: 29, championships: 0 },
    { name: "Mark Webber", number: 2, nationality: "AUS", years: "2007–2013", wins: 9, podiums: 42, championships: 0 },
    { name: "Sergio Perez", number: 11, nationality: "MEX", years: "2021–Present", wins: 5, podiums: 29, championships: 0 },
  ],
  "ferrari": [
    { name: "Charles Leclerc", number: 16, nationality: "MCO", years: "2019–Present", wins: 7, podiums: 30, championships: 0 },
    { name: "Carlos Sainz", number: 55, nationality: "ESP", years: "2021–2024", wins: 4, podiums: 20, championships: 0 },
    { name: "Sebastian Vettel", number: 5, nationality: "DEU", years: "2015–2020", wins: 14, podiums: 55, championships: 0 },
    { name: "Fernando Alonso", number: 14, nationality: "ESP", years: "2010–2014", wins: 11, podiums: 44, championships: 0 },
    { name: "Michael Schumacher", number: 7, nationality: "DEU", years: "1996–2006", wins: 72, podiums: 116, championships: 5 },
  ],
  "mclaren": [
    { name: "Lando Norris", number: 4, nationality: "GBR", years: "2019–Present", wins: 4, podiums: 25, championships: 0 },
    { name: "Oscar Piastri", number: 81, nationality: "AUS", years: "2023–Present", wins: 2, podiums: 8, championships: 0 },
    { name: "Daniel Ricciardo", number: 3, nationality: "AUS", years: "2021–2022", wins: 1, podiums: 1, championships: 0 },
    { name: "Fernando Alonso", number: 14, nationality: "ESP", years: "2015–2018", wins: 0, podiums: 0, championships: 0 },
    { name: "Jenson Button", number: 22, nationality: "GBR", years: "2010–2017", wins: 8, podiums: 25, championships: 0 },
    { name: "Lewis Hamilton", number: 44, nationality: "GBR", years: "2007–2012", wins: 21, podiums: 49, championships: 1 },
  ],
  "aston-martin": [
    { name: "Fernando Alonso", number: 14, nationality: "ESP", years: "2023–Present", wins: 0, podiums: 8, championships: 0 },
    { name: "Lance Stroll", number: 18, nationality: "CAN", years: "2021–Present", wins: 0, podiums: 3, championships: 0 },
    { name: "Sebastian Vettel", number: 5, nationality: "DEU", years: "2021–2022", wins: 0, podiums: 0, championships: 0 },
  ],
  "alpine": [
    { name: "Esteban Ocon", number: 31, nationality: "FRA", years: "2021–2024", wins: 1, podiums: 3, championships: 0 },
    { name: "Pierre Gasly", number: 10, nationality: "FRA", years: "2023–Present", wins: 0, podiums: 1, championships: 0 },
    { name: "Fernando Alonso", number: 14, nationality: "ESP", years: "2021–2022", wins: 0, podiums: 1, championships: 0 },
  ],
  "williams": [
    { name: "Alexander Albon", number: 23, nationality: "THA", years: "2022–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Logan Sargeant", number: 2, nationality: "USA", years: "2023–2024", wins: 0, podiums: 0, championships: 0 },
    { name: "George Russell", number: 63, nationality: "GBR", years: "2019–2021", wins: 0, podiums: 1, championships: 0 },
    { name: "Jacques Villeneuve", number: 1, nationality: "CAN", years: "1996–1997", wins: 11, podiums: 21, championships: 1 },
  ],
  "rb": [
    { name: "Yuki Tsunoda", number: 22, nationality: "JPN", years: "2021–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Daniel Ricciardo", number: 3, nationality: "AUS", years: "2023–2024", wins: 0, podiums: 0, championships: 0 },
    { name: "Pierre Gasly", number: 10, nationality: "FRA", years: "2017–2022", wins: 1, podiums: 3, championships: 0 },
  ],
  "sauber": [
    { name: "Valtteri Bottas", number: 77, nationality: "FIN", years: "2022–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Zhou Guanyu", number: 24, nationality: "CHN", years: "2022–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Kimi Räikkönen", number: 7, nationality: "FIN", years: "2019–2021", wins: 0, podiums: 0, championships: 0 },
  ],
  "haas": [
    { name: "Kevin Magnussen", number: 20, nationality: "DNK", years: "2017–2020, 2022–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Nico Hulkenberg", number: 27, nationality: "DEU", years: "2023–Present", wins: 0, podiums: 0, championships: 0 },
    { name: "Romain Grosjean", number: 8, nationality: "FRA", years: "2016–2020", wins: 0, podiums: 0, championships: 0 },
  ],
};

interface TeamDriverLineupProps {
  team: Team;
}

export function TeamDriverLineup({ team }: TeamDriverLineupProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<"current" | "legends">("current");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".driver-card", {
            opacity: 0,
            y: 30,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.08,
          });
        },
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, [activeTab]);

  const historicalDrivers = TEAM_DRIVERS_HISTORY[team.id] || [];
  const currentDrivers = historicalDrivers.filter(d => d.years.includes("Present") || d.years.includes("2024"));
  const legendDrivers = historicalDrivers.filter(d => !d.years.includes("Present") && !d.years.includes("2024"));

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SplitText text="DRIVER LINEUP" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">Current squad and team legends who made history</p>
        </div>

        {/* Tab Navigation */}
        <GlassTabs
          tabs={[
            { id: "current", label: "Current Squad" },
            { id: "legends", label: "Team Legends" },
          ]}
          activeTab={activeTab}
          onChange={(tabId) => setActiveTab(tabId as "current" | "legends")}
          variant="pills"
          className="justify-center mb-12"
        />

        {/* Drivers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeTab === "current" ? currentDrivers : legendDrivers).map((driver) => (
            <DriverCard
              key={`${driver.name}-${driver.number}`}
              driver={driver}
              teamColour={team.colour}
              teamSecondaryColour={team.secondaryColour || team.colour}
            />
          ))}
        </div>

        {(activeTab === "current" ? currentDrivers : legendDrivers).length === 0 && (
          <div className="text-center py-16 text-secondary col-span-full">
            <p>No drivers found for this category.</p>
          </div>
        )}
      </Container>
    </section>
  );
}

interface DriverCardProps {
  driver: {
    name: string;
    number: number;
    nationality: string;
    years: string;
    wins: number;
    podiums: number;
    championships: number;
  };
  teamColour: string;
  teamSecondaryColour: string;
}

function DriverCard({ driver, teamColour, teamSecondaryColour }: DriverCardProps) {
  return (
    <GlassCard
      className="driver-card relative overflow-hidden group h-full"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-secondary": teamSecondaryColour } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />

      <div className="p-6 relative h-full flex flex-col">
        {/* Number badge */}
        <div className="absolute top-4 right-4 z-10 flex items-center justify-center">
          <GlassBadge variant="team" size="sm" team="custom" teamAccent={teamColour} className="px-3 py-1">
            #{driver.number}
          </GlassBadge>
        </div>

        <div className="flex-1 flex flex-col">
          {/* Driver name and flag */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-display-bold text-heading-lg text-primary truncate">{driver.name}</h3>
              <div className="flex items-center gap-2 mt-1 text-body-sm text-secondary">
                <Flag code={driver.nationality} size="sm" />
                <span>{driver.years}</span>
              </div>
            </div>
            {driver.championships > 0 && (
              <div className="flex-shrink-0 flex items-center gap-1">
                <Trophy className="h-5 w-5 text-accent-secondary" aria-hidden="true" />
                <span className="text-body font-bold text-primary">{driver.championships}</span>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center p-3 rounded-lg glass">
              <div className="font-display-bold text-heading-xl text-primary">{driver.wins}</div>
              <div className="text-micro text-secondary">Wins</div>
            </div>
            <div className="text-center p-3 rounded-lg glass">
              <div className="font-display-bold text-heading-xl text-primary">{driver.podiums}</div>
              <div className="text-micro text-secondary">Podiums</div>
            </div>
            <div className="text-center p-3 rounded-lg glass">
              <div className="font-display-bold text-heading-xl text-primary">{driver.championships}</div>
              <div className="text-micro text-secondary">Titles</div>
            </div>
          </div>

          {/* Team color accent */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />
        </div>
      </div>
    </GlassCard>
  );
}
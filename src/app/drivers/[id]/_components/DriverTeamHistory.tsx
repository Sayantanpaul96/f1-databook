"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";
import { ChevronDown } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Driver {
  id: string;
  number: number;
  code: string;
  firstName: string;
  lastName: string;
  name: string;
  fullName: string;
  broadcastName: string;
  nationality: string;
  dateOfBirth: string;
  placeOfBirth: string;
  debutYear: number;
  teamId?: string;
  teamName?: string;
  teamColour?: string;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  dnfs: number;
  entries: number;
  starts: number;
  currentTeamId?: string;
  careerStats: {
    championships: number;
    wins: number;
    podiums: number;
    poles: number;
    points: number;
    fastestLaps: number;
    dnfs: number;
    totalRaces: number;
  };
  seasonStats: {
    position: number;
    points: number;
    wins: number;
    podiums: number;
    poles: number;
    fastestLaps: number;
    dnfs: number;
    races: number;
  } | null;
  headToHead: Record<string, unknown>;
}

interface DriverSeasonStats {
  driverId: string;
  season: number;
  teamId: string;
  teamName: string;
  teamColour: string;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  races: number;
}

function getTeamColour(teamName?: string, teamColour?: string): string {
  if (teamColour) return teamColour;
  const teamColours: Record<string, string> = {
    "Mercedes": "#00D2BE",
    "Red Bull Racing": "#1E41FF",
    "Ferrari": "#DC143C",
    "McLaren": "#FF8700",
    "Aston Martin": "#006F62",
    "Alpine": "#0090FF",
    "Williams": "#005AFF",
    "RB": "#6692FF",
    "Sauber": "#00E701",
    "Haas": "#B6B6B6",
  };
  return teamColours[teamName || ""] || "#666666";
}

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

interface DriverTeamHistoryProps {
  driver: Driver;
  career: DriverSeasonStats[];
}

export function DriverTeamHistory({ driver, career }: DriverTeamHistoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".team-card", {
            opacity: 0,
            y: 20,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.05,
          });
        },
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, []);

  // Group seasons by team
  const teamHistory = career.reduce((acc, season) => {
    const teamName = season.teamName || "Unknown";
    if (!acc[teamName]) {
      acc[teamName] = {
        name: teamName,
        colour: getTeamColour(teamName, season.teamColour),
        seasons: [],
        totalWins: 0,
        totalPodiums: 0,
        totalPoles: 0,
        totalPoints: 0,
        totalRaces: 0,
        championships: 0,
      };
    }
    acc[teamName].seasons.push(season);
    acc[teamName].totalWins += season.wins;
    acc[teamName].totalPodiums += season.podiums;
    acc[teamName].totalPoles += season.poles;
    acc[teamName].totalPoints += season.points;
    acc[teamName].totalRaces += season.races;
    if (season.position === 1) acc[teamName].championships++;
    return acc;
  }, {} as Record<string, {
    name: string;
    colour: string;
    seasons: DriverSeasonStats[];
    totalWins: number;
    totalPodiums: number;
    totalPoles: number;
    totalPoints: number;
    totalRaces: number;
    championships: number;
  }>);

  const teams = Object.values(teamHistory).sort((a, b) => b.seasons[0].season - a.seasons[0].season);

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SplitText text="TEAM HISTORY" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">Every team {driver.firstName} has raced for in Formula 1</p>
        </div>

        <div className="space-y-6">
          {teams.map((team) => (
            <TeamHistoryCard
              key={team.name}
              team={team}
              isExpanded={expandedTeam === team.name}
              onToggle={() => setExpandedTeam(expandedTeam === team.name ? null : team.name)}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

function TeamHistoryCard({
  team,
  isExpanded,
  onToggle,
}: {
  team: {
    name: string;
    colour: string;
    seasons: DriverSeasonStats[];
    totalWins: number;
    totalPodiums: number;
    totalPoles: number;
    totalPoints: number;
    totalRaces: number;
    championships: number;
  };
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const teamColour = team.colour;

  return (
    <GlassCard
      className="team-card relative overflow-hidden group"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-glow": `${teamColour}40` } as React.CSSProperties}
    >
      {/* Team color accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />

      <div className="p-6">
        {/* Main row - clickable to expand */}
        <div className="flex items-center justify-between gap-4 cursor-pointer" onClick={onToggle}>
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${teamColour}20` } as React.CSSProperties}
            >
              <span className="text-xl font-bold" style={{ color: teamColour } as React.CSSProperties}>
                {team.name.split(" ").map(w => w[0]).join("")}
              </span>
            </div>
            <div className="min-w-0">
              <h3 className="font-display-bold text-heading-lg text-primary truncate">{team.name}</h3>
              <div className="flex items-center gap-4 mt-1 text-body-sm text-secondary">
                <span>{team.seasons.length} season{team.seasons.length !== 1 ? "s" : ""}</span>
                <span>{team.seasons[team.seasons.length - 1].season}–{team.seasons[0].season}</span>
              </div>
            </div>
          </div>

          {/* Summary stats */}
          <div className="flex items-center gap-6 text-sm hidden md:flex">
            <div className="text-center">
              <div className="font-display-bold text-heading-lg text-primary" style={{ color: teamColour }}>{team.totalWins}</div>
              <div className="text-micro text-secondary">Wins</div>
            </div>
            <div className="text-center">
              <div className="font-display-bold text-heading-lg text-primary" style={{ color: teamColour }}>{team.totalPodiums}</div>
              <div className="text-micro text-secondary">Podiums</div>
            </div>
            <div className="text-center">
              <div className="font-display-bold text-heading-lg text-primary" style={{ color: teamColour }}>{team.totalPoles}</div>
              <div className="text-micro text-secondary">Poles</div>
            </div>
            <div className="text-center">
              <div className="font-display-bold text-heading-lg text-primary" style={{ color: teamColour }}>{team.championships}</div>
              <div className="text-micro text-secondary">Titles</div>
            </div>
            <div className="text-center">
              <div className="font-display-bold text-heading-lg text-primary" style={{ color: teamColour }}>{team.totalPoints.toLocaleString()}</div>
              <div className="text-micro text-secondary">Points</div>
            </div>
          </div>

          {/* Expand indicator */}
          <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-secondary">
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Expanded seasons detail */}
        {isExpanded && (
          <div className="mt-6 pt-6 border-t border-border-hairline animate-slide-down">
            <div className="overflow-x-auto">
              <table className="w-full text-body-sm">
                <thead>
                  <tr className="text-left text-secondary border-b border-border-hairline">
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro">Season</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Races</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Wins</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Podiums</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Poles</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Fastest Laps</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Points</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">Position</th>
                    <th className="pb-2 px-2 font-semibold uppercase tracking-wider text-micro text-center">DNFs</th>
                  </tr>
                </thead>
                <tbody>
                  {team.seasons
                    .slice()
                    .sort((a, b) => b.season - a.season)
                    .map((season) => (
                      <tr key={season.season} className="border-b border-border-hairline/50 hover:bg-white/5">
                        <td className="py-3 px-2 font-mono-tabular font-medium text-primary">{season.season}</td>
                        <td className="py-3 px-2 text-center text-secondary">{season.races}</td>
                        <td className="py-3 px-2 text-center font-bold" style={{ color: teamColour }}>{season.wins}</td>
                        <td className="py-3 px-2 text-center font-bold" style={{ color: teamColour }}>{season.podiums}</td>
                        <td className="py-3 px-2 text-center font-bold" style={{ color: teamColour }}>{season.poles}</td>
                        <td className="py-3 px-2 text-center font-bold" style={{ color: teamColour }}>{season.fastestLaps}</td>
                        <td className="py-3 px-2 text-center font-mono-tabular font-medium text-primary">{season.points.toLocaleString()}</td>
                        <td className="py-3 px-2 text-center">
                          {season.position ? (
                            <span
                              className="inline-flex items-center justify-center w-8 h-8 rounded-full text-label font-bold"
                              style={{ background: `${teamColour}20`, color: teamColour } as React.CSSProperties}
                            >
                              {getOrdinal(season.position)}
                            </span>
                          ) : (
                            <span className="text-secondary">—</span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-center text-secondary">{season.dnfs}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
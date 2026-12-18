"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassTabs, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";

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
  results?: Array<{
    round: number;
    circuit: string;
    grid: number | null;
    position: number | null;
    points: number;
    status: string;
    fastestLap: boolean;
  }>;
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

function getStatusStyle(status: string): { bg: string; text: string } {
  if (status === "Finished") return { bg: "bg-green-500/20", text: "text-green-400" };
  if (status.includes("Collision") || status.includes("Accident")) return { bg: "bg-red-500/20", text: "text-red-400" };
  if (status.includes("Mechanical") || status.includes("Engine") || status.includes("Gearbox")) return { bg: "bg-amber-500/20", text: "text-amber-400" };
  return { bg: "bg-white/10", text: "text-white/70" };
}

interface DriverSeasonResultsProps {
  driver: Driver;
  seasonStats: DriverSeasonStats | null;
  career: DriverSeasonStats[];
}

export function DriverSeasonResults({ driver, seasonStats, career }: DriverSeasonResultsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedSeason, setSelectedSeason] = useState<DriverSeasonStats | null>(seasonStats);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".result-row, .result-card", {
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
  }, [selectedSeason, viewMode]);

  const sortedCareer = career.slice().sort((a, b) => b.season - a.season);
  const currentSeasonResults = selectedSeason?.results || [];
  const teamColour = selectedSeason ? getTeamColour(selectedSeason.teamName, selectedSeason.teamColour) : "";

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12">
          <div>
            <SplitText text="SEASON RESULTS" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
            <p className="text-body-lg text-secondary">Race-by-race breakdown for each season</p>
          </div>

          {/* Season selector */}
          <div className="flex items-center gap-4 flex-wrap">
            <label className="text-label font-medium text-secondary">Season:</label>
            <select
              value={selectedSeason?.season || ""}
              onChange={(e) => {
                const season = parseInt(e.target.value);
                const found = career.find(s => s.season === season);
                setSelectedSeason(found || null);
              }}
              className="px-4 py-2 glass rounded-xl text-body-sm font-medium text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/50 min-w-[180px] bg-obsidian-900/50 border-border-hairline"
              style={{ "--team-accent": teamColour } as React.CSSProperties}
            >
              <option value="">Select Season</option>
              {sortedCareer.map((season) => (
                <option key={season.season} value={season.season.toString()}>
                  {season.season} ({season.teamName})
                </option>
              ))}
            </select>

            {/* View mode toggle */}
            <GlassTabs
              tabs={[
                { id: "table", label: "Table" },
                { id: "cards", label: "Cards" },
              ]}
              activeTab={viewMode}
              onChange={(tabId) => setViewMode(tabId as "table" | "cards")}
              variant="segmented"
              size="sm"
              teamAccent={teamColour}
            />
          </div>
        </div>

        {selectedSeason ? (
          <>
            {/* Season summary */}
            <SeasonSummary season={selectedSeason} teamColour={teamColour} />

            {/* Results */}
            {viewMode === "table" ? (
              <ResultsTable results={currentSeasonResults} teamColour={teamColour} />
            ) : (
              <ResultsCards results={currentSeasonResults} teamColour={teamColour} />
            )}
          </>
        ) : (
          <div className="text-center py-16 text-secondary">
            <p>Select a season to view race results</p>
          </div>
        )}
      </Container>
    </section>
  );
}

function SeasonSummary({
  season,
  teamColour,
}: {
  season: DriverSeasonStats;
  teamColour: string;
}) {
  return (
    <GlassCard className="mb-8 p-6" hover strong style={{ "--team-accent": teamColour, "--team-glow": `${teamColour}40` } as React.CSSProperties}>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${teamColour}20` } as React.CSSProperties}
          >
            <span className="text-2xl font-bold" style={{ color: teamColour } as React.CSSProperties}>
              {season.teamName.split(" ").map(w => w[0]).join("")}
            </span>
          </div>
          <div>
            <h3 className="font-display-bold text-heading-xl text-primary">{season.season} Season</h3>
            <p className="text-body text-secondary">{season.teamName}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          <SummaryStat label="Position" value={season.position ? getOrdinal(season.position) : "—"} colour={teamColour} />
          <SummaryStat label="Points" value={season.points.toLocaleString()} colour={teamColour} />
          <SummaryStat label="Wins" value={season.wins} colour={teamColour} />
          <SummaryStat label="Podiums" value={season.podiums} colour={teamColour} />
          <SummaryStat label="Poles" value={season.poles} colour={teamColour} />
          <SummaryStat label="Fastest Laps" value={season.fastestLaps} colour={teamColour} />
          <SummaryStat label="Races" value={season.races} colour={teamColour} />
          <SummaryStat label="DNFs" value={season.dnfs} colour={teamColour} />
        </div>
      </div>
    </GlassCard>
  );
}

function SummaryStat({ label, value, colour }: { label: string; value: string | number; colour: string }) {
  return (
    <div className="text-center p-3 glass rounded-xl">
      <div className="font-display-bold text-heading-xl text-primary" style={{ color: colour }}>{value}</div>
      <div className="text-micro text-secondary uppercase tracking-wider mt-1">{label}</div>
    </div>
  );
}

function ResultsTable({
  results,
  teamColour,
}: {
  results: DriverSeasonStats["results"];
  teamColour: string;
}) {
  if (!results || results.length === 0) {
    return (
      <GlassCard className="py-16 text-center">
        <p className="text-secondary">No race results available for this season</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="overflow-hidden" padding="none" strong style={{ "--team-accent": teamColour } as React.CSSProperties}>
      <div className="overflow-x-auto">
        <table className="w-full text-body-sm">
          <thead>
            <tr className="text-left text-secondary border-b border-border-hairline">
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Round</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Grand Prix</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Grid</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Pos</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Points</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Status</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Fastest Lap</th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => (
              <tr key={result.round} className="result-row border-b border-border-hairline/50 hover:bg-white/5">
                <td className="py-4 px-6 font-mono-tabular font-medium text-primary">{result.round}</td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <Flag code={result.circuit} size="sm" />
                    <span className="text-primary">{result.circuit}</span>
                  </div>
                </td>
                <td className="py-4 px-6 text-center text-secondary">{result.grid || "—"}</td>
                <td className="py-4 px-6 text-center">
                  {result.position ? (
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-body font-bold ${
                        result.position === 1 ? "bg-amber-500 text-black" :
                        result.position === 2 ? "bg-gray-400 text-black" :
                        result.position === 3 ? "bg-amber-700 text-white" :
                        "glass text-primary border-border-hairline"
                      }`}
                    >
                      {result.position}
                    </span>
                  ) : (
                    <span className="text-secondary">—</span>
                  )}
                </td>
                <td className="py-4 px-6 text-center font-mono-tabular font-medium text-primary">{result.points}</td>
                <td className="py-4 px-6 text-center">
                  {(() => {
                    const style = getStatusStyle(result.status);
                    return (
                      <span className={`inline-flex items-center px-3 py-1 rounded text-label font-medium ${style.bg} ${style.text}`}>
                        {result.status}
                      </span>
                    );
                  })()}
                </td>
                <td className="py-4 px-6 text-center">
                  {result.fastestLap && (
                    <GlassBadge variant="team" size="sm" team="custom" teamAccent={teamColour} className="gap-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: teamColour }} />
                      FL
                    </GlassBadge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}

function ResultsCards({
  results,
  teamColour,
}: {
  results: DriverSeasonStats["results"];
  teamColour: string;
}) {
  if (!results || results.length === 0) {
    return (
      <GlassCard className="py-16 text-center">
        <p className="text-secondary">No race results available for this season</p>
      </GlassCard>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {results.map((result) => (
        <GlassCard key={result.round} className="result-card p-4" hover style={{ "--team-accent": teamColour, borderColor: `${teamColour}30` } as React.CSSProperties}>
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <Flag code={result.circuit} size="sm" />
              <div>
                <div className="font-semibold text-primary">{result.circuit}</div>
                <div className="text-micro text-secondary">Round {result.round}</div>
              </div>
            </div>
            <div className="text-right">
              {result.position ? (
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold ${
                    result.position === 1 ? "bg-amber-500 text-black" :
                    result.position === 2 ? "bg-gray-400 text-black" :
                    result.position === 3 ? "bg-amber-700 text-white" :
                    "glass text-primary border-border-hairline"
                  }`}
                >
                  {result.position}
                </span>
              ) : (
                <span className="text-secondary text-body-sm">DNF</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 glass rounded-xl">
              <div className="font-display-bold text-heading-lg" style={{ color: teamColour }}>{result.grid || "—"}</div>
              <div className="text-micro text-secondary">Grid</div>
            </div>
            <div className="p-3 glass rounded-xl">
              <div className="font-display-bold text-heading-lg text-primary">{result.points}</div>
              <div className="text-micro text-secondary">Points</div>
            </div>
            <div className="p-3 glass rounded-xl">
              <div className="font-display-bold text-heading-lg" style={{ color: teamColour }}>
                {result.fastestLap ? "⚡" : "—"}
              </div>
              <div className="text-micro text-secondary">Fastest</div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-border-hairline">
            {(() => {
              const style = getStatusStyle(result.status);
              return (
                <span className={`inline-flex items-center px-3 py-1 rounded text-label font-medium ${style.bg} ${style.text}`}>
                  {result.status}
                </span>
              );
            })()}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
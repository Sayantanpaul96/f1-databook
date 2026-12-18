"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Card } from "@/components/ui/Card";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";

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

function getTeamColour(teamName?: string): string {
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
      gsap.from(section.querySelectorAll(".season-row, .result-card"), {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.05,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [selectedSeason, viewMode]);

  const sortedCareer = career.slice().sort((a, b) => b.season - a.season);

  const currentSeasonResults = selectedSeason?.results || [];

  return (
    <section ref={sectionRef} className="py-20 bg-surface">
      <Container size="2xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-12">
          <div>
            <h2 className="text-display-md font-heading font-bold tracking-tight text-foreground mb-2">
              Season Results
            </h2>
            <p className="text-lg text-muted-foreground">
              Race-by-race breakdown for each season
            </p>
          </div>

          {/* Season selector */}
          <div className="flex items-center gap-4 flex-wrap">
            <label className="text-sm text-muted-foreground">Season:</label>
            <select
              value={selectedSeason?.season || ""}
              onChange={(e) => {
                const season = parseInt(e.target.value);
                const found = career.find(s => s.season === season);
                setSelectedSeason(found || null);
              }}
              className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 min-w-[180px]"
            >
              <option value="">Select Season</option>
              {sortedCareer.map((season) => (
                <option key={season.season} value={season.season.toString()}>
                  {season.season} ({season.teamName})
                </option>
              ))}
            </select>

            {/* View mode toggle */}
            <div className="flex bg-background border border-border/50 rounded-xl p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  viewMode === "table"
                    ? "bg-accent text-white shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  viewMode === "cards"
                    ? "bg-accent text-white shadow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Cards
              </button>
            </div>
          </div>
        </div>

        {selectedSeason ? (
          <>
            {/* Season summary */}
            <SeasonSummary season={selectedSeason} teamColour={getTeamColour(selectedSeason.teamName)} />

            {/* Results */}
            {viewMode === "table" ? (
              <ResultsTable results={currentSeasonResults} teamColour={getTeamColour(selectedSeason.teamName)} />
            ) : (
              <ResultsCards results={currentSeasonResults} teamColour={getTeamColour(selectedSeason.teamName)} />
            )}
          </>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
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
    <Card variant="elevated" className="mb-8 p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${teamColour}20` } as React.CSSProperties}
          >
            <span className="text-2xl font-black" style={{ color: teamColour } as React.CSSProperties}>
              {season.teamName.split(" ").map(w => w[0]).join("")}
            </span>
          </div>
          <div>
            <h3 className="text-xl font-heading font-bold text-foreground">{season.season} Season</h3>
            <p className="text-muted-foreground">{season.teamName}</p>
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
    </Card>
  );
}

function SummaryStat({ label, value, colour }: { label: string; value: string | number; colour: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl font-heading font-bold" style={{ color: colour } as React.CSSProperties}>{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{label}</div>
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
      <Card className="py-16 text-center">
        <p className="text-muted-foreground">No race results available for this season</p>
      </Card>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground border-b border-border/50">
            <th className="pb-3 px-2 font-medium">Round</th>
            <th className="pb-3 px-2 font-medium">Grand Prix</th>
            <th className="pb-3 px-2 font-medium text-center">Grid</th>
            <th className="pb-3 px-2 font-medium text-center">Pos</th>
            <th className="pb-3 px-2 font-medium text-center">Points</th>
            <th className="pb-3 px-2 font-medium text-center">Status</th>
            <th className="pb-3 px-2 font-medium text-center">Fastest Lap</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.round} className="season-row border-b border-border/30 hover:bg-background/50">
              <td className="py-3 px-2 font-medium text-foreground">{result.round}</td>
              <td className="py-3 px-2">
                <div className="flex items-center gap-3">
                  <Flag code={result.circuit} size="sm" />
                  <span className="text-foreground">{result.circuit}</span>
                </div>
              </td>
              <td className="py-3 px-2 text-center text-muted-foreground">{result.grid || "—"}</td>
              <td className="py-3 px-2 text-center">
                {result.position ? (
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                      result.position === 1 ? "bg-amber-500 text-black" :
                      result.position === 2 ? "bg-gray-400 text-black" :
                      result.position === 3 ? "bg-amber-700 text-white" :
                      "bg-surface text-foreground"
                    }`}
                  >
                    {result.position}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="py-3 px-2 text-center font-medium text-foreground">{result.points}</td>
              <td className="py-3 px-2 text-center">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    result.status === "Finished" ? "bg-green-500/20 text-green-400" :
                    result.status.includes("Collision") ? "bg-red-500/20 text-red-400" :
                    "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {result.status}
                </span>
              </td>
              <td className="py-3 px-2 text-center">
                {result.fastestLap && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: teamColour } as React.CSSProperties}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: teamColour } as React.CSSProperties} />
                    FL
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
      <Card className="py-16 text-center">
        <p className="text-muted-foreground">No race results available for this season</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {results.map((result) => (
        <Card key={result.round} className="result-card p-4" style={{ borderColor: `${teamColour}30` } as React.CSSProperties}>
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <Flag code={result.circuit} size="sm" />
              <div>
                <div className="text-sm font-semibold text-foreground">{result.circuit}</div>
                <div className="text-xs text-muted-foreground">Round {result.round}</div>
              </div>
            </div>
            <div className="text-right">
              {result.position ? (
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-lg font-black ${
                    result.position === 1 ? "bg-amber-500 text-black" :
                    result.position === 2 ? "bg-gray-400 text-black" :
                    result.position === 3 ? "bg-amber-700 text-white" :
                    "bg-surface text-foreground"
                  }`}
                >
                  {result.position}
                </span>
              ) : (
                <span className="text-muted-foreground text-sm">DNF</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2 rounded-lg bg-background/50">
              <div className="text-lg font-bold" style={{ color: teamColour } as React.CSSProperties}>{result.grid || "—"}</div>
              <div className="text-xs text-muted-foreground">Grid</div>
            </div>
            <div className="p-2 rounded-lg bg-background/50">
              <div className="text-lg font-bold text-foreground">{result.points}</div>
              <div className="text-xs text-muted-foreground">Points</div>
            </div>
            <div className="p-2 rounded-lg bg-background/50">
              <div className="text-lg font-bold" style={{ color: teamColour } as React.CSSProperties}>
                {result.fastestLap ? "⚡" : "—"}
              </div>
              <div className="text-xs text-muted-foreground">Fastest</div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-border/50">
            <span
              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                result.status === "Finished" ? "bg-green-500/20 text-green-400" :
                result.status.includes("Collision") ? "bg-red-500/20 text-red-400" :
                "bg-amber-500/20 text-amber-400"
              }`}
            >
              {result.status}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
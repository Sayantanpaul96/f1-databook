"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Info } from "lucide-react";

interface RaceSession {
  meetingKey: number;
  sessionKey: number;
  name: string;
  year: number;
}

interface Stint {
  driver_number: number;
  stint_number: number;
  compound: string;
  lap_start: number;
  lap_end: number;
  tyre_age_at_start: number;
}

function getCompoundColor(compound: string): { bg: string; text: string } {
  const colors: Record<string, { bg: string; text: string }> = {
    SOFT: { bg: "#FF3333", text: "#FFFFFF" },
    MEDIUM: { bg: "#FFD700", text: "#000000" },
    HARD: { bg: "#FFFFFF", text: "#000000" },
    INTERMEDIATE: { bg: "#00B050", text: "#FFFFFF" },
    WET: { bg: "#0070C0", text: "#FFFFFF" },
  };
  return colors[compound.toUpperCase()] || { bg: "#666666", text: "#FFFFFF" };
}

export default function RaceTyresPage() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [stints, setStints] = useState<Stint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [raceRes, stintsRes] = await Promise.all([
          fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`),
          fetch(`/api/races?action=stints&sessionKey=${sessionKey}`),
        ]);

        if (raceRes.status === 404) {
          const errData = await raceRes.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!raceRes.ok) throw new Error("Failed to fetch race");

        if (stintsRes.status === 404) {
          setStints([]);
        } else if (!stintsRes.ok) {
          throw new Error("Failed to fetch stints");
        } else {
          const stintsData = await stintsRes.json();
          setStints(stintsData);
        }

        const raceData = await raceRes.json();
        if (!raceData) {
          setNotFoundError("Race not found");
          return;
        }

        setRace(raceData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (!isNaN(meetingKey) && !isNaN(sessionKey)) {
      fetchData();
    }
  }, [meetingKey, sessionKey]);

  if (loading || isNaN(meetingKey) || isNaN(sessionKey)) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" background="gradient">
              <Container size="2xl">
                <div className="animate-pulse space-y-8">
                  <div className="h-8 bg-surface/50 rounded w-1/4" />
                  <div className="h-12 bg-surface/50 rounded w-1/2" />
                </div>
              </Container>
            </Section>
            <Section paddingY="xl" background="default">
              <Container size="2xl">
                <div className="animate-pulse space-y-8">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="bg-surface rounded-2xl border border-border/50 p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-border/50" />
                        <div className="h-6 w-24 bg-border/50 rounded" />
                      </div>
                      <div className="space-y-3">
                        <div className="h-16 bg-border/50 rounded" />
                        <div className="h-16 bg-border/50 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </Container>
            </Section>
          </Container>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-destructive/10 rounded-2xl w-fit mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-destructive mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">Failed to Load Data</h1>
            <p className="text-muted-foreground mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFoundError || !race) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
              <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">No Data Available</h1>
            <p className="text-muted-foreground mb-6">
              {notFoundError || "No tyre strategy data found for this race."}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              The race may not have occurred yet or data is not available.
            </p>
            <a
              href="/races"
              className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
            >
              ← Back to Races
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Group by driver
  const stintsByDriver = new Map<number, Stint[]>();
  for (const stint of stints) {
    const existing = stintsByDriver.get(stint.driver_number) || [];
    existing.push(stint);
    stintsByDriver.set(stint.driver_number, existing);
  }

  // Sort stints by stint number for each driver
  for (const [, driverStints] of stintsByDriver) {
    driverStints.sort((a, b) => a.stint_number - b.stint_number);
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Section paddingY="xl" background="gradient">
          <Container size="2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
                  {race.year} {race.name}
                </p>
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-4">
                  Tyre Strategy
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Detailed tyre strategy for every driver. Compound choices, stint lengths, and pit windows.
                </p>
              </div>
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}`}
                className="px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
              >
                ← Back to Race
              </Link>
            </div>
          </Container>
        </Section>

        <Section paddingY="xl" background="default">
          <Container size="2xl">
            {stints.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Tyre strategy data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(stintsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, driverStints]) => {
                    const totalLaps = driverStints.reduce((sum, s) => sum + (s.lap_end - s.lap_start + 1), 0);
                    return (
                      <div key={driverNumber} className="bg-surface rounded-2xl border border-border/50 p-6">
                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                          <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                            <span className="font-heading font-bold text-accent text-xl">{driverNumber}</span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-foreground">Driver #{driverNumber}</h3>
                            <p className="text-sm text-muted-foreground">
                              {driverStints.length} stint{driverStints.length !== 1 ? "s" : ""} • {totalLaps} laps
                            </p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          {driverStints.map((stint) => {
                            const laps = stint.lap_end - stint.lap_start + 1;
                            const compoundColor = getCompoundColor(stint.compound);
                            return (
                              <div key={stint.stint_number} className="flex items-center gap-4 p-4 bg-background rounded-xl">
                                <div className="flex-shrink-0 w-12 text-center">
                                  <span className="text-xs font-bold text-muted-foreground">Stint {stint.stint_number}</span>
                                </div>
                                <div className="flex-1 flex items-center gap-4">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                                      style={{ backgroundColor: compoundColor.bg, color: compoundColor.text }}
                                    >
                                      {stint.compound}
                                    </div>
                                    <div>
                                      <p className="font-medium text-foreground">{stint.compound} Compound</p>
                                      <p className="text-sm text-muted-foreground">Laps {stint.lap_start}–{stint.lap_end}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-6 ml-auto text-sm">
                                    <div className="text-center">
                                      <p className="font-mono font-bold text-foreground">{laps}</p>
                                      <p className="text-muted-foreground">Laps</p>
                                    </div>
                                    <div className="text-center">
                                      <p className="font-mono font-bold text-foreground">
                                        {stint.tyre_age_at_start}
                                      </p>
                                      <p className="text-muted-foreground">Start Age</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GlassCard, GlassBadge, GlassLoadingState, GlassErrorState, GlassEmptyState, EmptyState } from "@/components/ui";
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
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <Container size="2xl">
            <Section paddingY="xl" className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
              <Container size="2xl">
                <div className="relative z-10 animate-pulse space-y-8">
                  <div className="h-8 bg-[var(--color-surface-base)]/50 rounded w-1/4" />
                  <div className="h-12 bg-[var(--color-surface-base)]/50 rounded w-1/2" />
                </div>
              </Container>
            </Section>
            <Section paddingY="xl">
              <Container size="2xl">
                <div className="animate-pulse space-y-8">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="bg-[var(--color-surface-base)] rounded-2xl border border-[var(--color-border-hairline)] p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-[var(--color-border-hairline)]" />
                        <div className="h-6 w-24 bg-[var(--color-border-hairline)] rounded" />
                      </div>
                      <div className="space-y-3">
                        <div className="h-16 bg-[var(--color-border-hairline)] rounded" />
                        <div className="h-16 bg-[var(--color-border-hairline)] rounded" />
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
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-[var(--color-border-hairline)]" style={{ background: "rgba(245,34,50,0.1)" }}>
              <AlertTriangle className="w-10 h-10 text-[var(--color-accent-primary)] mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">Failed to Load Data</h1>
            <p className="text-secondary mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[var(--color-accent-primary)] text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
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
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-[var(--color-border-hairline)]">
              <Info className="w-10 h-10 text-secondary mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">No Data Available</h1>
            <p className="text-secondary mb-6">
              {notFoundError || "No tyre strategy data found for this race."}
            </p>
            <p className="text-sm text-secondary/70 mb-8">
              The race may not have occurred yet or data is not available.
            </p>
            <Link
              href="/races"
              className="inline-flex items-center gap-2 px-6 py-3 glass rounded-xl font-medium text-secondary border border-[var(--color-border-hairline)] hover:border-[var(--color-accent-primary)]/50 hover:bg-[var(--color-accent-primary)]/10 transition-all"
            >
              ← Back to Races
            </Link>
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
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Section paddingY="xl" className="relative">
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
          <Container size="2xl">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div>
                <p className="text-micro font-semibold uppercase tracking-wider text-[var(--color-accent-primary)] mb-2">
                  {race.year} {race.name}
                </p>
                <h1 className="font-display-bold text-display-xl md:text-display-2xl text-primary mb-4">
                  Tyre Strategy
                </h1>
                <p className="text-body-lg text-secondary max-w-2xl">
                  Detailed tyre strategy for every driver. Compound choices, stint lengths, and pit windows.
                </p>
              </div>
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}`}
                className="glass-link px-6 py-3 rounded-xl font-medium text-body-sm transition-all"
              >
                ← Back to Race
              </Link>
            </div>
          </Container>
        </Section>

        <Section paddingY="xl">
          <Container size="2xl">
            {stints.length === 0 ? (
              <EmptyState
                illustration={<svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9v2m6 0v2" /></svg>}
                title="No Tyre Data"
                message="Tyre strategy data not available for this race."
                size="lg"
              />
            ) : (
              <div className="space-y-6">
                {Array.from(stintsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, driverStints]) => {
                    const totalLaps = driverStints.reduce((sum, s) => sum + (s.lap_end - s.lap_start + 1), 0);
                    return (
                      <GlassCard key={driverNumber} className="p-6" hover strong>
                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[var(--color-border-hairline)]">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(245,34,50,0.1)" }}>
                            <span className="font-display-bold text-xl text-[var(--color-accent-primary)]">{driverNumber}</span>
                          </div>
                          <div>
                            <h3 className="font-display-bold text-heading-lg text-primary">Driver #{driverNumber}</h3>
                            <p className="text-body-sm text-secondary">{driverStints.length} stint{driverStints.length !== 1 ? "s" : ""} • {totalLaps} laps</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          {driverStints.map((stint) => {
                            const laps = stint.lap_end - stint.lap_start + 1;
                            const compoundColor = getCompoundColor(stint.compound);
                            return (
                              <div key={stint.stint_number} className="flex items-center gap-4 p-4 glass rounded-xl">
                                <div className="flex-shrink-0 w-12 text-center">
                                  <span className="text-micro font-bold text-secondary">Stint {stint.stint_number}</span>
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
                                      <p className="font-medium text-primary">{stint.compound} Compound</p>
                                      <p className="text-body-sm text-secondary">Laps {stint.lap_start}–{stint.lap_end}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-6 ml-auto text-body-sm">
                                    <div className="text-center">
                                      <p className="font-display-bold text-heading-md text-primary tabular-nums">{laps}</p>
                                      <p className="text-micro text-secondary">Laps</p>
                                    </div>
                                    <div className="text-center">
                                      <p className="font-display-bold text-heading-md text-primary tabular-nums">
                                        {stint.tyre_age_at_start}
                                      </p>
                                      <p className="text-micro text-secondary">Start Age</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </GlassCard>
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
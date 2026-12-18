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

interface PitStop {
  driver_number: number;
  lap_number: number;
  date: string;
  pit_duration: number;
}

export default function RacePitStopsPage() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [pitStops, setPitStops] = useState<PitStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [raceRes, pitStopsRes] = await Promise.all([
          fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`),
          fetch(`/api/races?action=pit-stops&sessionKey=${sessionKey}`),
        ]);

        if (raceRes.status === 404) {
          const errData = await raceRes.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!raceRes.ok) throw new Error("Failed to fetch race");

        if (pitStopsRes.status === 404) {
          setPitStops([]);
        } else if (!pitStopsRes.ok) {
          throw new Error("Failed to fetch pit stops");
        } else {
          const pitStopsData = await pitStopsRes.json();
          setPitStops(pitStopsData);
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
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-[var(--color-border-hairline)]">
                              <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Lap</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Time</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
                            {Array.from({ length: 3 }).map((_, j) => (
                              <tr key={j} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 font-mono text-secondary">—</td>
                                <td className="px-4 py-3 text-center font-mono text-secondary">—</td>
                                <td className="px-4 py-3 text-center font-mono font-semibold text-[var(--color-accent-primary)]">—</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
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
              {notFoundError || "No pit stop data found for this race."}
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
  const stopsByDriver = new Map<number, PitStop[]>();
  for (const stop of pitStops) {
    const existing = stopsByDriver.get(stop.driver_number) || [];
    existing.push(stop);
    stopsByDriver.set(stop.driver_number, existing);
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
                  Pit Stops
                </h1>
                <p className="text-body-lg text-secondary max-w-2xl">
                  Detailed pit stop analysis for every driver. Stop times, lap numbers, and strategy.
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
            {pitStops.length === 0 ? (
              <EmptyState
                illustration={<svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                title="No Pit Stop Data"
                message="Pit stop data not available for this race."
                size="lg"
              />
            ) : (
              <div className="space-y-6">
                {Array.from(stopsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, stops]) => (
                    <GlassCard key={driverNumber} className="p-6" hover strong>
                      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[var(--color-border-hairline)]">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(245,34,50,0.1)" }}>
                          <span className="font-display-bold text-xl text-[var(--color-accent-primary)]">{driverNumber}</span>
                        </div>
                        <div>
                          <h3 className="font-display-bold text-heading-lg text-primary">Driver #{driverNumber}</h3>
                          <p className="text-body-sm text-secondary">{stops.length} pit stop{stops.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-[var(--color-border-hairline)]">
                              <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Lap</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Time</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
                            {stops.map((stop, index) => (
                              <tr key={index} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 py-3 font-mono text-secondary">{stop.lap_number}</td>
                                <td className="px-4 py-3 text-center font-mono text-secondary">
                                  {new Date(stop.date).toLocaleTimeString("en-US", { hour12: false, minute: "2-digit", second: "2-digit", hour: "2-digit" })}
                                </td>
                                <td className="px-4 py-3 text-center font-mono font-semibold text-[var(--color-accent-primary)]">
                                  {(stop.pit_duration / 1000).toFixed(3)}s
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </GlassCard>
                  ))}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
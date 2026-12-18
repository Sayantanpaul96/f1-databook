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

interface Lap {
  driver_number: number;
  lap_number: number;
  lap_duration: number | null;
  sector_1: number | null;
  sector_2: number | null;
  sector_3: number | null;
  is_pit_out_lap: boolean;
}

function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(3);
  return `${minutes}:${seconds.padStart(6, "0")}`;
}

function formatSectorTime(ms: number): string {
  return (ms / 1000).toFixed(3);
}

export default function RaceLapsPage() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [raceRes, lapsRes] = await Promise.all([
          fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`),
          fetch(`/api/races?action=laps&sessionKey=${sessionKey}`),
        ]);

        if (raceRes.status === 404) {
          const errData = await raceRes.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!raceRes.ok) throw new Error("Failed to fetch race");

        if (lapsRes.status === 404) {
          setLaps([]);
        } else if (!lapsRes.ok) {
          throw new Error("Failed to fetch laps");
        } else {
          const lapsData = await lapsRes.json();
          setLaps(lapsData);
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
                <div className="animate-pulse">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[var(--color-border-hairline)] bg-[var(--color-surface-base)]/50">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Driver</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Lap</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Time</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S1</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S2</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S3</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Pit Out</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <tr key={i} className="hover:bg-[var(--color-surface-base)]/50 transition-colors">
                            <td className="px-4 py-3 font-medium text-secondary">—</td>
                            <td className="px-4 py-3 font-mono text-secondary">—</td>
                            <td className="px-4 py-3 text-center font-mono font-semibold text-secondary">—</td>
                            <td className="px-4 py-3 text-center font-mono text-secondary">—</td>
                            <td className="px-4 py-3 text-center font-mono text-secondary">—</td>
                            <td className="px-4 py-3 text-center font-mono text-secondary">—</td>
                            <td className="px-4 py-3 text-center">—</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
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
              {notFoundError || "No lap time data found for this race."}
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
                  Lap Times
                </h1>
                <p className="text-body-lg text-secondary max-w-2xl">
                  Lap-by-lap analysis with sector times for every driver.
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
            {laps.length === 0 ? (
              <EmptyState
                illustration={<svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                title="No Lap Data"
                message="Lap time data not available for this race."
                size="lg"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[var(--color-border-hairline)] bg-[var(--color-surface-base)]/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Driver</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-secondary uppercase tracking-wider">Lap</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S1</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S2</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">S3</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-secondary uppercase tracking-wider">Pit Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-hairline)]/50">
                    {laps.slice(0, 500).map((lap) => (
                      <tr key={`${lap.driver_number}-${lap.lap_number}`} className="hover:bg-[var(--color-surface-base)]/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-primary">
                          {lap.driver_number}
                        </td>
                        <td className="px-4 py-3 font-mono text-secondary">{lap.lap_number}</td>
                        <td className="px-4 py-3 text-center font-mono font-semibold text-primary">
                          {lap.lap_duration ? formatLapTime(lap.lap_duration) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-secondary">
                          {lap.sector_1 ? formatSectorTime(lap.sector_1) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-secondary">
                          {lap.sector_2 ? formatSectorTime(lap.sector_2) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-secondary">
                          {lap.sector_3 ? formatSectorTime(lap.sector_3) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {lap.is_pit_out_lap && (
                            <GlassBadge variant="team" size="sm" team="custom" teamAccent="#FF8700" className="gap-1">
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#FF8700" }} />
                              Pit Out
                            </GlassBadge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {laps.length > 500 && (
                  <p className="text-center text-body-sm text-secondary mt-4">
                    Showing first 500 laps of {laps.length} total.
                  </p>
                )}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
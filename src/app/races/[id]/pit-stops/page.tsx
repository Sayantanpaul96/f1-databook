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
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border/50">
                              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lap</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wired">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/30">
                            {Array.from({ length: 3 }).map((_, j) => (
                              <tr key={j} className="hover:bg-background/50 transition-colors">
                                <td className="px-4 py-3 font-mono text-muted-foreground">—</td>
                                <td className="px-4 py-3 text-center font-mono text-foreground">—</td>
                                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">—</td>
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
              {notFoundError || "No pit stop data found for this race."}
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
  const stopsByDriver = new Map<number, PitStop[]>();
  for (const stop of pitStops) {
    const existing = stopsByDriver.get(stop.driver_number) || [];
    existing.push(stop);
    stopsByDriver.set(stop.driver_number, existing);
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
                  Pit Stops
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Detailed pit stop analysis for every driver. Stop times, lap numbers, and strategy.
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
            {pitStops.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Pit stop data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(stopsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, stops]) => (
                    <div key={driverNumber} className="bg-surface rounded-2xl border border-border/50 p-6">
                      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                        <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                          <span className="font-heading font-bold text-accent text-xl">{driverNumber}</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-foreground">Driver #{driverNumber}</h3>
                          <p className="text-sm text-muted-foreground">{stops.length} pit stop{stops.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border/50">
                              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lap</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wired">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/30">
                            {stops.map((stop, index) => (
                              <tr key={index} className="hover:bg-background/50 transition-colors">
                                <td className="px-4 py-3 font-mono text-muted-foreground">{stop.lap_number}</td>
                                <td className="px-4 py-3 text-center font-mono text-foreground">
                                  {new Date(stop.date).toLocaleTimeString("en-US", { hour12: false, minute: "2-digit", second: "2-digit", hour: "2-digit" })}
                                </td>
                                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">
                                  {(stop.pit_duration / 1000).toFixed(3)}s
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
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
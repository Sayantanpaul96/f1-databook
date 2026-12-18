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

interface RaceControlMessage {
  date: string;
  category: string;
  message: string;
  flag?: string;
  scope?: string;
  driver_number?: number;
}

export default function RaceControlPage() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [raceControl, setRaceControl] = useState<RaceControlMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [raceRes, raceControlRes] = await Promise.all([
          fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`),
          fetch(`/api/races?action=race-control&sessionKey=${sessionKey}`),
        ]);

        if (raceRes.status === 404) {
          const errData = await raceRes.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!raceRes.ok) throw new Error("Failed to fetch race");

        if (raceControlRes.status === 404) {
          setRaceControl([]);
        } else if (!raceControlRes.ok) {
          throw new Error("Failed to fetch race control");
        } else {
          const raceControlData = await raceControlRes.json();
          setRaceControl(raceControlData);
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
                    <div key={i} className="bg-surface rounded-2xl border border-border/50 overflow-hidden">
                      <div className="px-6 py-4 bg-accent/10 border-b border-border/30">
                        <div className="h-6 w-24 bg-border/50 rounded" />
                        <div className="h-4 w-16 bg-border/50 rounded mt-1" />
                      </div>
                      <div className="divide-y divide-border/30">
                        {Array.from({ length: 3 }).map((_, j) => (
                          <div key={j} className="px-6 py-4 hover:bg-background/50 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-4">
                                <time className="font-mono text-sm text-muted-foreground whitespace-nowrap">—</time>
                              </div>
                              <p className="text-foreground whitespace-pre-wrap break-words sm:max-w-2xl">—</p>
                            </div>
                          </div>
                        ))}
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
              {notFoundError || "No race control data found for this race."}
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

  // Group by category
  const messagesByCategory = new Map<string, RaceControlMessage[]>();
  for (const msg of raceControl) {
    const category = msg.category || "Other";
    const existing = messagesByCategory.get(category) || [];
    existing.push(msg);
    messagesByCategory.set(category, existing);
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
                  Race Control
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  All race control messages including safety cars, flags, penalties, and track conditions.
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
            {raceControl.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Race control data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(messagesByCategory.entries())
                  .sort((a, b) => a[0].localeCompare(b[0]))
                  .map(([category, messages]) => (
                    <div key={category} className="bg-surface rounded-2xl border border-border/50 overflow-hidden">
                      <div className="px-6 py-4 bg-accent/10 border-b border-border/30">
                        <h3 className="text-lg font-bold text-accent capitalize">{category.toLowerCase()}</h3>
                        <p className="text-sm text-muted-foreground">{messages.length} message{messages.length !== 1 ? "s" : ""}</p>
                      </div>
                      <div className="divide-y divide-border/30">
                        {messages.map((msg, index) => (
                          <div key={index} className="px-6 py-4 hover:bg-background/50 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-4">
                                <time className="font-mono text-sm text-muted-foreground whitespace-nowrap">
                                  {new Date(msg.date).toLocaleTimeString("en-US", {
                                    hour12: false,
                                    minute: "2-digit",
                                    second: "2-digit",
                                    hour: "2-digit"
                                  })}
                                </time>
                                {msg.flag && (
                                  <span className="px-2 py-1 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-500">
                                    {msg.flag}
                                  </span>
                                )}
                                {msg.scope && (
                                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-500">
                                    {msg.scope}
                                  </span>
                                )}
                                {msg.driver_number && (
                                  <span className="px-2 py-1 text-xs font-mono font-bold rounded-full bg-accent/20 text-accent">
                                    #{msg.driver_number}
                                  </span>
                                )}
                              </div>
                              <p className="text-foreground whitespace-pre-wrap break-words sm:max-w-2xl">
                                {msg.message}
                              </p>
                            </div>
                          </div>
                        ))}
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
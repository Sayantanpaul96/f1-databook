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
                    <div key={i} className="bg-[var(--color-surface-base)] rounded-2xl border border-[var(--color-border-hairline)] overflow-hidden">
                      <div className="px-6 py-4 bg-[var(--color-accent-primary)]/10 border-b border-[var(--color-border-hairline)]">
                        <div className="h-6 w-24 bg-[var(--color-border-hairline)] rounded" />
                        <div className="h-4 w-16 bg-[var(--color-border-hairline)] rounded mt-1" />
                      </div>
                      <div className="divide-y divide-[var(--color-border-hairline)]/50">
                        {Array.from({ length: 3 }).map((_, j) => (
                          <div key={j} className="px-6 py-4 hover:bg-white/5 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-4">
                                <time className="font-mono text-body-sm text-secondary whitespace-nowrap">—</time>
                              </div>
                              <p className="text-secondary whitespace-pre-wrap break-words sm:max-w-2xl">—</p>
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
              {notFoundError || "No race control data found for this race."}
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

  // Group by category
  const messagesByCategory = new Map<string, RaceControlMessage[]>();
  for (const msg of raceControl) {
    const category = msg.category || "Other";
    const existing = messagesByCategory.get(category) || [];
    existing.push(msg);
    messagesByCategory.set(category, existing);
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
                  Race Control
                </h1>
                <p className="text-body-lg text-secondary max-w-2xl">
                  All race control messages including safety cars, flags, penalties, and track conditions.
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
            {raceControl.length === 0 ? (
              <EmptyState
                illustration={<svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
                title="No Race Control Data"
                message="Race control data not available for this race."
                size="lg"
              />
            ) : (
              <div className="space-y-6">
                {Array.from(messagesByCategory.entries())
                  .sort((a, b) => a[0].localeCompare(b[0]))
                  .map(([category, messages]) => (
                    <GlassCard key={category} className="overflow-hidden" padding="none" strong>
                      <div className="px-6 py-4 bg-[var(--color-accent-primary)]/10 border-b border-[var(--color-border-hairline)]">
                        <h3 className="font-display-bold text-heading-md text-[var(--color-accent-primary)] capitalize">{category.toLowerCase()}</h3>
                        <p className="text-body-sm text-secondary">{messages.length} message{messages.length !== 1 ? "s" : ""}</p>
                      </div>
                      <div className="divide-y divide-[var(--color-border-hairline)]/50">
                        {messages.map((msg, index) => (
                          <div key={index} className="px-6 py-4 hover:bg-white/5 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-3 flex-wrap">
                                <time className="font-mono text-body-sm text-secondary whitespace-nowrap">
                                  {new Date(msg.date).toLocaleTimeString("en-US", {
                                    hour12: false,
                                    minute: "2-digit",
                                    second: "2-digit",
                                    hour: "2-digit"
                                  })}
                                </time>
                                {msg.flag && (
                                  <GlassBadge variant="team" size="sm" team="custom" teamAccent="#FFD700">
                                    {msg.flag}
                                  </GlassBadge>
                                )}
                                {msg.scope && (
                                  <GlassBadge variant="team" size="sm" team="custom" teamAccent="#0090FF">
                                    {msg.scope}
                                  </GlassBadge>
                                )}
                                {msg.driver_number && (
                                  <GlassBadge variant="team" size="sm" team="custom" teamAccent="#F52232">
                                    #{msg.driver_number}
                                  </GlassBadge>
                                )}
                              </div>
                              <p className="text-primary whitespace-pre-wrap break-words sm:max-w-2xl">
                                {msg.message}
                              </p>
                            </div>
                          </div>
                        ))}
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
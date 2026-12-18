"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { RaceCard } from "./_components/RaceCard";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

interface RaceEvent {
  round: number;
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  countryCode: string;
  city: string;
  location: string;
  date: string;
  dateStart: string;
  dateEnd: string;
  gmtOffset: string;
  year: number;
  sessionType: string;
  isSprint: boolean;
  hasOccurred: boolean;
}

function RaceSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border/50 p-6 animate-pulse">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-xl bg-border/50" />
        <div className="flex-1">
          <div className="h-4 w-3/4 bg-border/50 rounded mb-2" />
          <div className="h-3 w-1/2 bg-border/50 rounded" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full bg-border/50 rounded" />
        <div className="h-4 w-2/3 bg-border/50 rounded" />
        <div className="h-4 w-1/2 bg-border/50 rounded" />
      </div>
    </div>
  );
}

function RacesPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [completedRaces, setCompletedRaces] = useState<RaceEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRaces() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/races?action=calendar&year=${season}`);
        if (!res.ok) throw new Error("Failed to fetch races");
        const calendar = await res.json();
        const completed = calendar.filter((e: RaceEvent) => e.hasOccurred && e.sessionType === "Race");
        setCompletedRaces(completed);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchRaces();
  }, [season]);

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Races Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                  Race Results
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Complete results from every {season} Formula 1 Grand Prix.
                  Finishing orders, fastest laps, pit strategies, and more.
                </p>
              </div>
            </Container>
          </Section>

          {/* Races List */}
          <Section paddingY="xl" background="default">
            <Container size="2xl">
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <RaceSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20 text-muted-foreground">
                  <p>Error loading races: {error}</p>
                </div>
              ) : completedRaces.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                  <p>No completed races yet for the {season} season.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {completedRaces.map((event, index) => (
                    <RaceCard key={`${event.meetingKey}-${event.sessionKey}`} event={event} index={index} />
                  ))}
                </div>
              )}
            </Container>
          </Section>

          {/* Past Seasons */}
          <Section paddingY="xl" background="surface">
            <Container size="2xl">
              <h2 className="text-display-sm font-heading font-bold text-foreground mb-8 text-center">
                Historical Race Results
              </h2>
              <div className="flex flex-wrap justify-center gap-2">
                {[2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010].map((year) => (
                  <Link
                    key={year}
                    href={`/races/season/${year}`}
                    className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                  >
                    {year}
                  </Link>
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

export default function RacesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section paddingY="xl" background="gradient">
                <Container size="2xl">
                  <div className="text-center max-w-3xl mx-auto animate-pulse">
                    <div className="h-12 w-3/4 bg-border/50 rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-border/50 rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl" background="default">
                <Container size="2xl">
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-surface rounded-2xl border border-border/50 p-6 animate-pulse"
                      >
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-border/50" />
                          <div className="flex-1">
                            <div className="h-4 w-3/4 bg-border/50 rounded mb-2" />
                            <div className="h-3 w-1/2 bg-border/50 rounded" />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="h-4 w-full bg-border/50 rounded" />
                          <div className="h-4 w-2/3 bg-border/50 rounded" />
                          <div className="h-4 w-1/2 bg-border/50 rounded" />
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
      }
    >
      <RacesPageContent />
    </Suspense>
  );
}
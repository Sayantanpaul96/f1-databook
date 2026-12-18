"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CalendarCard } from "./_components/CalendarCard";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

interface CalendarEvent {
  round: number;
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  countryCode: string;
  location: string;
  date: string;
  year: number;
  sessionType: string;
  isSprint: boolean;
  hasOccurred: boolean;
}

function CalendarSkeleton() {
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

function CalendarPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [calendar, setCalendar] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCalendar() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/races?action=calendar&year=${season}`);
        if (!res.ok) throw new Error("Failed to fetch calendar");
        const data = await res.json();
        setCalendar(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCalendar();
  }, [season]);

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Calendar Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                  Formula 1 Calendar
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  The complete {season} Formula 1 World Championship calendar.
                  Track every Grand Prix from lights out to chequered flag.
                </p>
              </div>
            </Container>
          </Section>

          {/* Calendar List */}
          <Section paddingY="xl" background="default">
            <Container size="2xl">
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <CalendarSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20 text-muted-foreground">
                  <p>Error loading calendar: {error}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {calendar.map((event, index) => (
                    <CalendarCard key={`${event.meetingKey}-${event.sessionKey}`} event={event} index={index} />
                  ))}
                </div>
              )}
            </Container>
          </Section>

          {/* Past Seasons Link */}
          <Section paddingY="xl" background="surface">
            <Container size="2xl">
              <div className="text-center">
                <h2 className="text-display-sm font-heading font-bold text-foreground mb-4">
                  Historical Calendars
                </h2>
                <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Explore Formula 1 calendars from past seasons.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[2023, 2022, 2021, 2020, 2019, 2018].map((year) => (
                    <Link
                      key={year}
                      href={`/calendar/${year}`}
                      className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                    >
                      {year}
                    </Link>
                  ))}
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

export default function CalendarPage() {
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
      <CalendarPageContent />
    </Suspense>
  );
}
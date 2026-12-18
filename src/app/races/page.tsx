"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { GlassCard, GlassBadge, GlassLoadingState, GlassErrorState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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

function RaceCard({ event, index }: { event: RaceEvent; index: number }) {
  const cardRef = useRef<any>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true,
        },
      }
    );

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === card) t.kill();
      });
    };
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const sessionColour = "#DC143C"; // Red for race

  return (
    <GlassCard
      ref={cardRef}
      className="relative flex flex-col md:flex-row items-stretch md:items-center gap-4 p-4 md:p-6"
      hover
      strong
      padding="none"
      style={{ "--team-accent": sessionColour, "--team-glow": `${sessionColour}40` } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />

      <div className="flex-shrink-0 w-16 md:w-20 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl font-display-bold text-lg md:text-xl bg-gradient-to-br from-[var(--team-accent)] to-[var(--team-glow)] text-white shadow-lg">
          {event.round}
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Flag code={event.countryCode} size="md" className="flex-shrink-0" />
          <div>
            <h3 className="font-display-bold text-heading-lg text-primary">{event.name}</h3>
            <p className="text-body-sm text-secondary">{event.circuit}, {event.country}</p>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-1 text-body-sm">
          <GlassBadge variant="default" size="sm" className="gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(event.date)}</span>
          </GlassBadge>
        </div>
      </div>

      <div className="flex-shrink-0 w-40 md:w-48 flex flex-col items-center gap-2">
        <GlassBadge variant="team" size="sm" team="custom" teamAccent={sessionColour}>
          Race
        </GlassBadge>
        <Link
          href={`/races/${event.meetingKey}-${event.sessionKey}`}
          className="w-full text-center px-4 py-2.5 rounded-xl font-medium transition-all"
          style={{
            background: `linear-gradient(135deg, ${sessionColour}, ${sessionColour}CC)`,
            color: "#000",
          } as React.CSSProperties}
        >
          View Result
        </Link>
      </div>
    </GlassCard>
  );
}

import { useRef } from "react";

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
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Races Hero */}
          <Section paddingY="xl" className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
            <Container size="2xl">
              <div className="relative z-10 text-center max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6" style={{ borderColor: "var(--color-border-hairline)" }}>
                  <span className="text-micro font-semibold uppercase tracking-wider text-[var(--color-accent-primary)]">{season} Season</span>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--color-accent-primary)" }} />
                  <span className="text-micro font-medium text-secondary">{completedRaces.length || "—"} Races</span>
                </div>
                <h1 className="font-display-bold text-display-xl md:text-display-2xl text-primary mb-4">
                  Race Results
                </h1>
                <p className="text-body-lg md:text-heading-sm text-secondary max-w-2xl mx-auto leading-relaxed">
                  Complete results from every {season} Formula 1 Grand Prix.
                  Finishing orders, fastest laps, pit strategies, and more.
                </p>
              </div>
            </Container>
          </Section>

          {/* Races List */}
          <Section paddingY="xl">
            <Container size="2xl">
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <GlassLoadingState key={i} variant="pulse" />
                  ))}
                </div>
              ) : error ? (
                <GlassErrorState
                  title="Failed to Load Races"
                  message={error}
                  onRetry={() => window.location.reload()}
                />
              ) : completedRaces.length === 0 ? (
                <div className="text-center py-20 text-secondary">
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
          <Section paddingY="xl" className="bg-obsidian-900/50">
            <Container size="2xl">
              <div className="text-center">
                <h2 className="font-display-bold text-display-sm text-primary mb-4">
                  Historical Race Results
                </h2>
                <p className="text-secondary mb-8 max-w-2xl mx-auto">
                  Explore Formula 1 race results from past seasons.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010].map((year) => (
                    <Link
                      key={year}
                      href={`/races/season/${year}`}
                      className="glass-link px-4 py-2 rounded-xl text-body-sm font-medium transition-all"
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

export default function RacesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--color-bg-main)]">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section paddingY="xl" className="relative">
                <Container size="2xl">
                  <div className="text-center max-w-3xl mx-auto animate-pulse">
                    <div className="h-12 w-3/4 bg-[var(--color-border-hairline)] rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-[var(--color-border-hairline)] rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section paddingY="xl">
                <Container size="2xl">
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <GlassLoadingState key={i} variant="pulse" />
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
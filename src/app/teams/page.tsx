"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { GlassCard, GlassLink, GlassBadge } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { ChevronRight, Trophy, MapPin, Calendar } from "lucide-react";
import { Flag } from "@/components/ui/Flag";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  secondaryColour?: string;
  base: string;
  country: string;
  countryCode?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  logoUrl?: string;
  chassis?: string;
  powerUnit?: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

function TeamSkeleton() {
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

function TeamCard({ team }: { team: Team }) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: cardRef.current,
        start: "top 85%",
        onEnter: () => gsap.fromTo(cardRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }),
        once: true,
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <GlassCard
      ref={cardRef as any}
      className="relative overflow-hidden group flex flex-col"
      hover
      strong
      team={team.id}
      padding="none"
      style={{ "--team-accent": team.colour, "--team-secondary": team.secondaryColour || team.colour } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <GlassBadge variant="default" size="sm" className="mb-2">
              {team.country}
            </GlassBadge>
            <h3 className="font-display-bold text-heading-lg text-primary truncate">{team.name}</h3>
            <p className="text-body-sm text-secondary truncate">{team.fullName}</p>
          </div>
          {team.logoUrl && (
            <div className="flex-shrink-0 w-16 h-16 relative">
              <img
                src={team.logoUrl}
                alt={`${team.name} logo`}
                className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                loading="lazy"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          <div className="text-center p-3 rounded-lg glass">
            <div className="font-display-bold text-heading-xl text-primary">{team.championships}</div>
            <div className="text-micro text-secondary">Titles</div>
          </div>
          <div className="text-center p-3 rounded-lg glass">
            <div className="font-display-bold text-heading-xl text-primary">{team.wins}</div>
            <div className="text-micro text-secondary">Wins</div>
          </div>
          <div className="text-center p-3 rounded-lg glass">
            <div className="font-display-bold text-heading-xl text-primary">{team.podiums}</div>
            <div className="text-micro text-secondary">Podiums</div>
          </div>
          <div className="text-center p-3 rounded-lg glass">
            <div className="font-display-bold text-heading-xl text-primary">{team.poles}</div>
            <div className="text-micro text-secondary">Poles</div>
          </div>
        </div>

        <div className="space-y-2 text-body-sm text-secondary mb-4 flex-1">
          <div className="flex items-center gap-2">
            <Flag code={team.countryCode || team.country} size="sm" />
            <span>{team.base}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            <span>First entry: {team.firstEntry}</span>
          </div>
          {team.technicalDirector && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              <span>Tech Director: {team.technicalDirector}</span>
            </div>
          )}
          {team.teamPrincipal && (
            <div className="flex items-center gap-2">
              <Trophy className="h-3.5 w-3.5" />
              <span>Principal: {team.teamPrincipal}</span>
            </div>
          )}
        </div>

        {team.currentDriverNumbers.length > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-micro text-secondary">Drivers:</span>
            <div className="flex flex-wrap gap-1">
              {team.currentDriverNumbers.slice(0, 2).map((num: number) => (
                <GlassBadge key={num} variant="team" size="sm" team={team.id}>#{num}</GlassBadge>
              ))}
              {team.currentDriverNumbers.length > 2 && (
                <GlassBadge variant="outline" size="sm">+{team.currentDriverNumbers.length - 2}</GlassBadge>
              )}
            </div>
          </div>
        )}

        <GlassLink
          variant="team"
          size="md"
          team={team.id}
          className="mt-auto w-full text-center py-3"
          href={`/teams/${team.id}`}
        >
          View Team Profile
        </GlassLink>
      </div>
    </GlassCard>
  );
}

function TeamsPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTeams() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/teams?action=all&season=${season}`);
        if (!res.ok) throw new Error("Failed to fetch teams");
        const data = await res.json();
        setTeams(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchTeams();
  }, [season]);

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Teams Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <div className="text-center max-w-3xl mx-auto">
                <SplitText text="FORMULA 1 TEAMS" as="h1" className="font-display-bold text-display-2xl md:text-display-3xl text-primary mb-6" split="words" stagger={0.08} />
                <p className="text-body-lg text-secondary leading-relaxed">
                  Explore every constructor on the {season} grid. From historic champions to new challengers —
                  discover team histories, driver lineups, car galleries, and season-by-season timelines.
                </p>
              </div>
            </Container>
          </Section>

          {/* Teams Grid */}
          <Section paddingY="xl" background="default">
            <Container size="2xl">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <TeamSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20 text-secondary">
                  <p>Error loading teams: {error}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map((team) => (
                    <TeamCard key={team.id} team={team} />
                  ))}
                </div>
              )}
            </Container>
          </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

export default function TeamsPage() {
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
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
      <TeamsPageContent />
    </Suspense>
  );
}
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TeamCard } from "./_components/TeamCard";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

interface Team {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  base: string;
  country: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  teamPrincipal?: string;
  technicalDirector?: string;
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
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                  Formula 1 Teams
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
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
                <div className="text-center py-20 text-muted-foreground">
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
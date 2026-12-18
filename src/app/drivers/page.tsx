"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DriverCard } from "./_components/DriverCard";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Info } from "lucide-react";

interface Driver {
  id: string;
  number: number;
  code: string;
  firstName: string;
  lastName: string;
  name: string;
  fullName: string;
  broadcastName: string;
  nationality: string;
  dateOfBirth: string;
  placeOfBirth: string;
  debutYear: number;
  teamId?: string;
  teamName?: string;
  teamColour?: string;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  dnfs: number;
  entries: number;
  starts: number;
  currentTeamId?: string;
  careerStats: {
    championships: number;
    wins: number;
    podiums: number;
    poles: number;
    points: number;
    fastestLaps: number;
    dnfs: number;
    totalRaces: number;
  };
  seasonStats: {
    position: number;
    points: number;
    wins: number;
    podiums: number;
    poles: number;
    fastestLaps: number;
    dnfs: number;
    races: number;
  } | null;
  headToHead: Record<string, unknown>;
  headshotUrl?: string;
}

function DriverSkeleton() {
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

function DriversPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDrivers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/drivers?action=all&season=${season}`);
        if (!res.ok) throw new Error("Failed to fetch drivers");
        const data = await res.json();
        setDrivers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchDrivers();
  }, [season]);

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Drivers Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="2xl">
              <div className="text-center max-w-3xl mx-auto">
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                  Formula 1 Drivers
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Explore every driver on the {season} grid. From world champions to rookies —
                  discover driver profiles, career statistics, team histories, and head-to-head comparisons.
                </p>
              </div>
            </Container>
          </Section>

          {/* Drivers Grid */}
          <Section paddingY="xl" background="default">
            <Container size="2xl">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <DriverSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20">
                  <div className="p-4 bg-destructive/10 rounded-2xl w-fit mx-auto mb-6">
                    <AlertTriangle className="w-10 h-10 text-destructive mx-auto mb-3" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">Failed to Load Drivers</h2>
                  <p className="text-muted-foreground mb-6">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                  >
                    Retry
                  </button>
                </div>
              ) : drivers.length === 0 ? (
                <div className="text-center py-20">
                  <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
                    <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">No Drivers Found</h2>
                  <p className="text-muted-foreground mb-6">
                    No driver data available for the {season} season.
                  </p>
                  <p className="text-sm text-muted-foreground/70">
                    Try selecting a different season from the header dropdown.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {drivers.map((driver) => (
                    <DriverCard key={driver.id} driver={driver} />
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

export default function DriversPage() {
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
      <DriversPageContent />
    </Suspense>
  );
}
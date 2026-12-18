"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CircuitCard } from "./_components/CircuitCard";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";

interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number;
  laps: number;
  corners: number;
  firstGP: number;
  lastGP: number;
  totalRaces: number;
  description: string;
  altitude: number;
  drsZones: number;
  coordinates: { lat: number; lng: number };
  lapRecord: { driver: string; team: string; time: string; year: number } | null;
  type: "permanent" | "street" | "road";
}

function CircuitSkeleton() {
  return (
    <div className="bg-surface rounded-2xl border border-border/50 overflow-hidden animate-pulse">
      <div className="aspect-video bg-gradient-to-br from-border/50 to-border/20" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-3/4 bg-border/50 rounded" />
        <div className="h-4 w-1/2 bg-border/50 rounded" />
        <div className="h-4 w-1/3 bg-border/50 rounded" />
      </div>
    </div>
  );
}

function CircuitsPageContent() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCircuits() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/circuits?action=all&season=${season}`);
        if (!res.ok) throw new Error("Failed to fetch circuits");
        const data = await res.json();
        setCircuits(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCircuits();
  }, [season]);

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Hero Section */}
          <Section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-surface/50 to-transparent" />
            <Container size="2xl">
              <div className="text-center py-20 md:py-32">
                <h1 className="text-display-lg md:text-display-xl font-heading font-black tracking-tight text-foreground mb-6">
                  Circuits
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                  From the streets of Monaco to the high-speed straights of Monza.
                  Explore every circuit that has hosted a Formula 1 World Championship Grand Prix.
                </p>
                <div className="mt-10 flex items-center justify-center gap-8 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-foreground">{circuits.length || "—"}</span>
                    <span className="text-sm uppercase tracking-wider">Circuits</span>
                  </div>
                  <div className="w-px h-8 bg-border/50" />
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-foreground">
                      {circuits.reduce((acc, c) => acc + c.totalRaces, 0) || "—"}
                    </span>
                    <span className="text-sm uppercase tracking-wider">Total Races</span>
                  </div>
                  <div className="w-px h-8 bg-border/50" />
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-foreground">
                      {new Set(circuits.map((c) => c.countryCode)).size || "—"}
                    </span>
                    <span className="text-sm uppercase tracking-wider">Countries</span>
                  </div>
                </div>
              </div>
            </Container>
          </Section>

          {/* Filters */}
          <Section background="surface" className="border-y border-border/50">
            <Container size="2xl">
              <div className="flex flex-col md:flex-row gap-4 py-6">
                <div className="flex-1 max-w-xs">
                  <label htmlFor="search" className="sr-only">Search circuits</label>
                  <input
                    type="search"
                    id="search"
                    placeholder="Search circuits..."
                    className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {["All", "Permanent", "Street", "Road"].map((type) => (
                    <button
                      key={type}
                      className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </Container>
          </Section>

          {/* Circuits Grid */}
          <Section className="py-20">
            <Container size="2xl">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <CircuitSkeleton key={i} />
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-20 text-muted-foreground">
                  <p>Error loading circuits: {error}</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                    {circuits.map((circuit) => (
                      <CircuitCard key={circuit.id} circuit={circuit} />
                    ))}
                  </div>

                  {circuits.length === 0 && (
                    <div className="text-center py-20 text-muted-foreground">
                      <p>No circuits found matching your criteria.</p>
                    </div>
                  )}
                </>
              )}
            </Container>
          </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

export default function CircuitsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section className="relative overflow-hidden">
                <Container size="2xl">
                  <div className="text-center py-20 md:py-32 animate-pulse">
                    <div className="h-12 w-3/4 bg-border/50 rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-border/50 rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section background="surface" className="border-y border-border/50">
                <Container size="2xl">
                  <div className="h-20 bg-border/50 rounded-xl animate-pulse" />
                </Container>
              </Section>
              <Section className="py-20">
                <Container size="2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-surface rounded-2xl border border-border/50 overflow-hidden animate-pulse"
                      >
                        <div className="aspect-video bg-gradient-to-br from-border/50 to-border/20" />
                        <div className="p-4 space-y-3">
                          <div className="h-5 w-3/4 bg-border/50 rounded" />
                          <div className="h-4 w-1/2 bg-border/50 rounded" />
                          <div className="h-4 w-1/3 bg-border/50 rounded" />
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
      <CircuitsPageContent />
    </Suspense>
  );
}
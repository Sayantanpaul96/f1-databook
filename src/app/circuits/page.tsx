"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GlassCard, GlassBadge, GlassLoadingState, GlassErrorState, GlassEmptyState, EmptyState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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

const circuitTypeColors: Record<string, string> = {
  permanent: "#00D2BE",
  street: "#FF8700",
  road: "#6692FF",
};

const circuitTypeLabels: Record<string, string> = {
  permanent: "Permanent",
  street: "Street",
  road: "Road Course",
};

function CircuitCard({ circuit, index }: { circuit: Circuit; index: number }) {
  const cardRef = useRef<any>(null);
  const typeColor = circuitTypeColors[circuit.type] || "#666666";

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

  return (
    <GlassCard
      ref={cardRef}
      className="relative flex flex-col overflow-hidden"
      hover
      strong
      padding="none"
      style={{ "--team-accent": typeColor, "--team-glow": `${typeColor}40` } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-glow)]" />

      {/* Circuit Image */}
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={`/circuits/${circuit.id}.jpg`}
          alt={`${circuit.name} circuit layout`}
          fill
          className="object-cover transition-transform duration-500 hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
        />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute top-3 right-3">
          <GlassBadge variant="team" size="sm" team="custom" teamAccent={typeColor}>
            {circuitTypeLabels[circuit.type]}
          </GlassBadge>
        </div>
      </div>

      {/* Circuit Info */}
      <div className="p-4 md:p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h3 className="font-display-bold text-heading-lg text-primary">{circuit.name}</h3>
            <p className="text-body-sm text-secondary flex items-center gap-1">
              <Flag code={circuit.countryCode} size="sm" />
              <span>{circuit.country}</span>
              <span>•</span>
              <span>{circuit.city}</span>
            </p>
          </div>
          <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${typeColor}20` }}>
            <span className="font-display-bold text-xl" style={{ color: typeColor }}>
              {circuit.name.split(" ").map(w => w[0]).join("")}
            </span>
          </div>
        </div>

        <p className="text-body-sm text-secondary/80 line-clamp-2 mb-4 flex-1">{circuit.description}</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--color-border-hairline)]">
          <div className="text-center p-3 glass rounded-xl">
            <div className="font-display-bold text-heading-md text-primary tabular-nums">{circuit.length} km</div>
            <div className="text-micro text-secondary uppercase tracking-wider">Length</div>
          </div>
          <div className="text-center p-3 glass rounded-xl">
            <div className="font-display-bold text-heading-md text-primary tabular-nums">{circuit.corners}</div>
            <div className="text-micro text-secondary uppercase tracking-wider">Corners</div>
          </div>
          <div className="text-center p-3 glass rounded-xl">
            <div className="font-display-bold text-heading-md text-primary tabular-nums">{circuit.totalRaces}</div>
            <div className="text-micro text-secondary uppercase tracking-wider">Total Races</div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

import { useRef } from "react";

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
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Hero Section */}
          <Section className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-accent-primary)]/10 via-transparent to-transparent" />
            <Container size="2xl">
              <div className="text-center py-16 md:py-24 relative z-10">
                <h1 className="font-display-bold text-display-xl md:text-display-2xl lg:text-display-3xl text-primary mb-6">
                  Circuits
                </h1>
                <p className="text-body-lg md:text-heading-sm text-secondary max-w-3xl mx-auto mb-10">
                  From the streets of Monaco to the high-speed straights of Monza.
                  Explore every circuit that has hosted a Formula 1 World Championship Grand Prix.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-8 text-secondary">
                  <div className="flex items-center gap-2">
                    <span className="font-display-bold text-display-sm text-primary">{circuits.length || "—"}</span>
                    <span className="text-micro font-medium uppercase tracking-wider">Circuits</span>
                  </div>
                  <div className="w-px h-8 bg-[var(--color-border-hairline)]" />
                  <div className="flex items-center gap-2">
                    <span className="font-display-bold text-display-sm text-primary">
                      {circuits.reduce((acc, c) => acc + c.totalRaces, 0) || "—"}
                    </span>
                    <span className="text-micro font-medium uppercase tracking-wider">Total Races</span>
                  </div>
                  <div className="w-px h-8 bg-[var(--color-border-hairline)]" />
                  <div className="flex items-center gap-2">
                    <span className="font-display-bold text-display-sm text-primary">
                      {new Set(circuits.map((c) => c.countryCode)).size || "—"}
                    </span>
                    <span className="text-micro font-medium uppercase tracking-wider">Countries</span>
                  </div>
                </div>
              </div>
            </Container>
          </Section>

          {/* Filters */}
          <Section className="bg-obsidian-900/50 border-y border-[var(--color-border-hairline)]">
            <Container size="2xl">
              <div className="flex flex-col md:flex-row gap-4 py-6">
                <div className="flex-1 max-w-xs">
                  <label htmlFor="search" className="sr-only">Search circuits</label>
                  <input
                    type="search"
                    id="search"
                    placeholder="Search circuits..."
                    className="w-full px-4 py-3 glass rounded-xl text-primary placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)]/50 transition-all"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {["All", "Permanent", "Street", "Road"].map((type) => (
                    <button
                      key={type}
                      className="glass-link px-4 py-2 rounded-xl text-body-sm font-medium transition-all"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </Container>
          </Section>

          {/* Circuits Grid */}
          <Section paddingY="xl">
            <Container size="2xl">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <GlassLoadingState key={i} variant="pulse" />
                  ))}
                </div>
              ) : error ? (
                <GlassErrorState
                  title="Failed to Load Circuits"
                  message={error}
                  onRetry={() => window.location.reload()}
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                    {circuits.map((circuit) => (
                      <CircuitCard key={circuit.id} circuit={circuit} index={0} />
                    ))}
                  </div>

                  {circuits.length === 0 && (
                    <EmptyState
                      illustration={<svg className="w-12 h-12 text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                      title="No Circuits Found"
                      message="No circuits found matching your criteria."
                      size="lg"
                    />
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
        <div className="min-h-screen bg-[var(--color-bg-main)]">
          <main className="flex-1 pt-16">
            <Container size="2xl">
              <Section className="relative overflow-hidden">
                <Container size="2xl">
                  <div className="text-center py-16 md:py-24 animate-pulse">
                    <div className="h-12 w-3/4 bg-[var(--color-border-hairline)] rounded mx-auto mb-6" />
                    <div className="h-6 w-1/2 bg-[var(--color-border-hairline)] rounded mx-auto" />
                  </div>
                </Container>
              </Section>
              <Section className="bg-obsidian-900/50 border-y border-[var(--color-border-hairline)]">
                <Container size="2xl">
                  <div className="h-20 bg-[var(--color-border-hairline)] rounded-xl animate-pulse" />
                </Container>
              </Section>
              <Section paddingY="xl">
                <Container size="2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
                    {Array.from({ length: 8 }).map((_, i) => (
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
      <CircuitsPageContent />
    </Suspense>
  );
}
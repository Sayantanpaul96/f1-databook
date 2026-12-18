"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { CircuitHero } from "./_components/CircuitHero";
import { CircuitStats } from "./_components/CircuitStats";
import { CircuitLayout } from "./_components/CircuitLayout";
import { CircuitWinners } from "./_components/CircuitWinners";
import { CircuitHistory } from "./_components/CircuitHistory";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Info } from "lucide-react";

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
  altitude: number;
  drsZones: number;
  fastestLap?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  lapRecord?: {
    time: string;
    driver: string;
    year: number;
    team: string;
  } | null;
  coordinates: {
    lat: number;
    lng: number;
  };
  type: "permanent" | "street" | "road";
  mapUrl?: string;
  layoutUrl?: string;
  imageUrl?: string;
  description: string;
}

interface CircuitSeasonStats {
  circuitId: string;
  season: number;
  layout?: string;
  races: number;
  winner?: {
    driver: string;
    team: string;
    time: string;
  };
  polePosition?: {
    driver: string;
    team: string;
    time: string;
  };
  fastestLap?: {
    driver: string;
    team: string;
    time: string;
  };
}

interface CircuitWinner {
  season: number;
  driver: string;
  team: string;
  grid: number;
  time: string;
  laps: number;
}

function CircuitPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const circuitId = params.id as string;
  const season = parseInt(searchParams.get("season") || "2024", 10);

  const [circuit, setCircuit] = useState<Circuit | null>(null);
  const [history, setHistory] = useState<CircuitSeasonStats[] | null>(null);
  const [winners, setWinners] = useState<CircuitWinner[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCircuitData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [circuitRes, historyRes, winnersRes] = await Promise.all([
          fetch(`/api/circuits?action=one&circuitId=${circuitId}&season=${season}`),
          fetch(`/api/circuits?action=history&circuitId=${circuitId}`),
          fetch(`/api/circuits?action=winners&circuitId=${circuitId}`),
        ]);

        // Handle 404 for circuit not found
        if (circuitRes.status === 404) {
          const errData = await circuitRes.json();
          setNotFoundError(errData.error || "Circuit not found");
          setLoading(false);
          return;
        }
        if (!circuitRes.ok) throw new Error("Failed to fetch circuit");

        // Handle 404 for history (not critical)
        if (historyRes.status === 404) {
          setHistory([]);
        } else if (!historyRes.ok) {
          throw new Error("Failed to fetch history");
        } else {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }

        // Handle 404 for winners (not critical)
        if (winnersRes.status === 404) {
          setWinners([]);
        } else if (!winnersRes.ok) {
          throw new Error("Failed to fetch winners");
        } else {
          const winnersData = await winnersRes.json();
          setWinners(winnersData);
        }

        const circuitData = await circuitRes.json();
        if (!circuitData) {
          setNotFoundError("Circuit not found");
          return;
        }

        setCircuit(circuitData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchCircuitData();
  }, [circuitId, season]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-10 px-6">
            <div className="h-80 bg-surface/50 rounded-2xl" />
            <div className="h-48 bg-surface/50 rounded-2xl" />
            <div className="h-48 bg-surface/50 rounded-2xl" />
            <div className="h-48 bg-surface/50 rounded-2xl" />
            <div className="h-48 bg-surface/50 rounded-2xl" />
          </div>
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

  if (notFoundError || !circuit) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
              <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">No Data Available</h1>
            <p className="text-muted-foreground mb-6">
              {notFoundError || "No circuit data found for this selection."}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              Try selecting a different season from the header dropdown, or check if the circuit ID is correct.
            </p>
            <a
              href="/circuits"
              className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
            >
              ← Back to Circuits
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CircuitHero circuit={circuit} />

      <Section className="py-20">
        <Container size="2xl">
          <CircuitStats circuit={circuit} />
        </Container>
      </Section>

      <Section background="surface" className="py-20">
        <Container size="2xl">
          <CircuitLayout circuit={circuit} />
        </Container>
      </Section>

      <Section className="py-20">
        <Container size="2xl">
          <CircuitWinners circuit={circuit} winners={winners || []} />
        </Container>
      </Section>

      <Section background="surface" className="py-20">
        <Container size="2xl">
          <CircuitHistory circuit={circuit} history={history || []} />
        </Container>
      </Section>

      <Footer />
    </div>
  );
}

export default function CircuitPage() {
  return <CircuitPageContent />;
}
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { RaceHero } from "./_components/RaceHero";
import { RaceResultsTable } from "./_components/RaceResultsTable";
import { RaceInfo } from "./_components/RaceInfo";
import { RaceWeather } from "./_components/RaceWeather";
import { RaceFastestLaps } from "./_components/RaceFastestLaps";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Info } from "lucide-react";

interface RaceResult {
  position: number;
  driverId: string;
  driverNumber: number;
  driverName: string;
  driverCode: string;
  teamId: string;
  teamName: string;
  teamColour: string;
  nationality: string;
  laps: number;
  gap: string;
  interval: string;
  status: string;
  points: number;
  grid: number;
  fastestLap: boolean;
  fastestLapTime?: number;
  fastestLapLap?: number;
  pitStops: number;
  tyreStrategy: Array<{ compound: string; laps: number; stint: number }>;
}

interface RaceSession {
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  location: string;
  date: string;
  year: number;
  round: number;
  totalLaps: number;
  raceDistance: number;
  results: RaceResult[];
  fastestLap: {
    driver: string;
    team: string;
    time: number;
    lap: number;
  } | null;
  polePosition: {
    driver: string;
    team: string;
    time: number;
  } | null;
  weather: {
    airTemp: number;
    trackTemp: number;
    humidity: number;
    condition: string;
  } | null;
  safetyCars: number;
  redFlags: number;
  attendance?: number;
}

function RacePageContent() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRace() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const res = await fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`);

        if (res.status === 404) {
          const errData = await res.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!res.ok) throw new Error("Failed to fetch race");

        const data = await res.json();
        if (!data) {
          setNotFoundError("Race not found");
          return;
        }
        setRace(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (!isNaN(meetingKey) && !isNaN(sessionKey)) {
      fetchRace();
    }
  }, [meetingKey, sessionKey]);

  if (loading || isNaN(meetingKey) || isNaN(sessionKey)) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-8 px-6">
            <div className="h-64 bg-surface/50 rounded-2xl" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="h-96 bg-surface/50 rounded-2xl" />
                <div className="h-48 bg-surface/50 rounded-2xl" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-surface/50 rounded-2xl" />
                <div className="h-48 bg-surface/50 rounded-2xl" />
              </div>
            </div>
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

  if (notFoundError || !race) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
              <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">No Data Available</h1>
            <p className="text-muted-foreground mb-6">
              {notFoundError || "No race data found for this selection."}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              The race may not have occurred yet or data is not available.
            </p>
            <a
              href="/races"
              className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
            >
              ← Back to Races
            </a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <RaceHero race={race} />

        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <RaceResultsTable race={race} />
                <RaceFastestLaps race={race} />
              </div>
              <div className="space-y-6">
                <RaceInfo race={race} />
                <RaceWeather race={race} />
              </div>
            </div>
          </Container>
        </Section>

        <Section paddingY="xl" background="surface">
          <Container size="2xl">
            <div className="text-center">
              <h2 className="text-display-sm font-heading font-bold text-foreground mb-4">
                More Race Details
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Explore detailed pit stop analysis, lap-by-lap timing, track conditions, and race control messages.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/laps`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Lap Times
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/pit-stops`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Pit Stops
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/tyres`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Tyre Strategy
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/race-control`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Race Control
                </Link>
              </div>
            </div>
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}

export default function RacePage() {
  return <RacePageContent />;
}
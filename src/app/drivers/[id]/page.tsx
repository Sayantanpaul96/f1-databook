"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { DriverHero } from "./_components/DriverHero";
import { DriverStats } from "./_components/DriverStats";
import { DriverTeamHistory } from "./_components/DriverTeamHistory";
import { DriverSeasonResults } from "./_components/DriverSeasonResults";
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

interface DriverSeasonStats {
  driverId: string;
  season: number;
  teamName: string;
  teamColour: string;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  races: number;
  results: Array<{
    round: number;
    circuit: string;
    position: number;
    points: number;
    status: string;
    grid: number;
    fastestLap: boolean;
  }>;
  teamId: string;
}

type DriverCareerStats = DriverSeasonStats[];

function DriverPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const driverId = params.id as string;
  const season = parseInt(searchParams.get("season") || "2024", 10);

  const [driver, setDriver] = useState<Driver | null>(null);
  const [seasonStats, setSeasonStats] = useState<DriverSeasonStats | null>(null);
  const [career, setCareer] = useState<DriverCareerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDriverData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [driverRes, seasonStatsRes, careerRes] = await Promise.all([
          fetch(`/api/drivers?action=one&driverId=${driverId}&season=${season}`),
          fetch(`/api/drivers?action=stats&driverId=${driverId}&season=${season}`),
          fetch(`/api/drivers?action=career&driverId=${driverId}&maxYear=${season}`),
        ]);

        // Handle 404 for driver not found
        if (driverRes.status === 404) {
          const errData = await driverRes.json();
          setNotFoundError(errData.error || "Driver not found");
          setLoading(false);
          return;
        }
        if (!driverRes.ok) throw new Error("Failed to fetch driver");

        // Handle 404 for season stats (not critical, just show empty)
        if (seasonStatsRes.status === 404) {
          setSeasonStats(null);
        } else if (!seasonStatsRes.ok) {
          throw new Error("Failed to fetch season stats");
        } else {
          const seasonStatsData = await seasonStatsRes.json();
          setSeasonStats(seasonStatsData);
        }

        // Handle 404 for career (not critical)
        if (careerRes.status === 404) {
          setCareer([]);
        } else if (!careerRes.ok) {
          throw new Error("Failed to fetch career");
        } else {
          const careerData = await careerRes.json();
          setCareer(careerData);
        }

        const driverData = await driverRes.json();
        if (!driverData) {
          setNotFoundError("Driver not found");
          return;
        }

        setDriver(driverData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchDriverData();
  }, [driverId, season]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-8 px-6">
            <div className="h-64 bg-surface/50 rounded-2xl" />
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

  if (notFoundError || !driver) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
              <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">No Data Available</h1>
            <p className="text-muted-foreground mb-6">
              {notFoundError || "No driver data found for this selection."}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              Try selecting a different season from the header dropdown, or check if the driver ID is correct.
            </p>
            <a
              href="/drivers"
              className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
            >
              ← Back to Drivers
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
        <DriverHero driver={driver} />
        <DriverStats driver={driver} seasonStats={seasonStats} career={career || []} />
        <DriverTeamHistory driver={driver} career={career || []} />
        <DriverSeasonResults driver={driver} seasonStats={seasonStats} career={career || []} />
      </main>

      <Footer />
    </div>
  );
}

export default function DriverPage() {
  return <DriverPageContent />;
}
"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { TeamHero } from "./_components/TeamHero";
import { TeamStats } from "./_components/TeamStats";
import { TeamDriverLineup } from "./_components/TeamDriverLineup";
import { TeamCarGallery } from "./_components/TeamCarGallery";
import { TeamSeasonTimeline } from "./_components/TeamSeasonTimeline";
import { Footer } from "@/components/layout/Footer";
import { AlertTriangle, Info } from "lucide-react";

interface Team {
  id: string;
  name: string;
  fullName: string;
  colour: string;
  secondaryColour?: string;
  base: string;
  country: string;
  logoUrl?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  chassis: string;
  powerUnit: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

interface TeamSeasonStats {
  teamId: string;
  season: number;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  drivers: Array<{
    number: number;
    name: string;
    points: number;
    position: number;
  }>;
}


function TeamPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const teamId = params.id as string;
  const season = parseInt(searchParams.get("season") || "2024", 10);

  const [team, setTeam] = useState<Team | null>(null);
  const [seasonStats, setSeasonStats] = useState<TeamSeasonStats | null>(null);
  const [history, setHistory] = useState<TeamSeasonStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTeamData() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const [teamRes, seasonStatsRes, historyRes] = await Promise.all([
          fetch(`/api/teams?action=one&teamId=${teamId}&season=${season}`),
          fetch(`/api/teams?action=stats&teamId=${teamId}&season=${season}`),
          fetch(`/api/teams?action=history&teamId=${teamId}&maxYear=${season}`),
        ]);

        // Handle 404 for team not found
        if (teamRes.status === 404) {
          const errData = await teamRes.json();
          setNotFoundError(errData.error || "Team not found");
          setLoading(false);
          return;
        }
        if (!teamRes.ok) throw new Error("Failed to fetch team");

        // Handle 404 for season stats (not critical)
        if (seasonStatsRes.status === 404) {
          setSeasonStats(null);
        } else if (!seasonStatsRes.ok) {
          throw new Error("Failed to fetch season stats");
        } else {
          const seasonStatsData = await seasonStatsRes.json();
          setSeasonStats(seasonStatsData);
        }

        // Handle 404 for history (not critical)
        if (historyRes.status === 404) {
          setHistory([]);
        } else if (!historyRes.ok) {
          throw new Error("Failed to fetch history");
        } else {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }

        const teamData = await teamRes.json();
        if (!teamData) {
          setNotFoundError("Team not found");
          return;
        }

        setTeam(teamData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchTeamData();
  }, [teamId, season]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-8 px-6">
            <div className="h-64 bg-surface/50 rounded-2xl" />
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

  if (notFoundError || !team) {
    return (
      <div className="min-h-screen bg-background">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
              <Info className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-3">No Data Available</h1>
            <p className="text-muted-foreground mb-6">
              {notFoundError || "No team data found for this selection."}
            </p>
            <p className="text-sm text-muted-foreground/70 mb-8">
              Try selecting a different season from the header dropdown, or check if the team ID is correct.
            </p>
            <a
              href="/teams"
              className="inline-flex items-center gap-2 px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
            >
              ← Back to Teams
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
        <TeamHero team={team} />
        <TeamStats team={team} seasonStats={seasonStats} />
        <TeamDriverLineup team={team} />
        <TeamCarGallery team={team} />
        <TeamSeasonTimeline team={team} history={history} />
      </main>

      <Footer />
    </div>
  );
}

export default function TeamPage() {
  return <TeamPageContent />;
}
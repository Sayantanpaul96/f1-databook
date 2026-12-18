// Teams API Route
// Provides client-side access to team data via fetch()

import { NextRequest, NextResponse } from "next/server";
import { getAllTeams, getTeam, getTeamSeasonStats, getTeamHistory } from "@/server/services/teams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "all";
  const season = searchParams.get("season") ? parseInt(searchParams.get("season")!, 10) : undefined;
  const teamId = searchParams.get("teamId");
  const maxYear = searchParams.get("maxYear") ? parseInt(searchParams.get("maxYear")!, 10) : undefined;

  try {
    let data;
    switch (action) {
      case "all":
        data = await getAllTeams(season);
        break;
      case "one":
        if (!teamId) return NextResponse.json({ error: "teamId required" }, { status: 400 });
        data = await getTeam(teamId, season);
        if (!data) return NextResponse.json({ error: "Team not found" }, { status: 404 });
        break;
      case "stats":
        if (!teamId || !season) return NextResponse.json({ error: "teamId and season required" }, { status: 400 });
        data = await getTeamSeasonStats(teamId, season);
        if (!data) return NextResponse.json({ error: "No season stats available" }, { status: 404 });
        break;
      case "history":
        if (!teamId) return NextResponse.json({ error: "teamId required" }, { status: 400 });
        data = await getTeamHistory(teamId, maxYear);
        if (!data || data.length === 0) return NextResponse.json({ error: "No history data available" }, { status: 404 });
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("Teams API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
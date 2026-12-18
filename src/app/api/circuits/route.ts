// Circuits API Route
// Provides client-side access to circuit data via fetch()

import { NextRequest, NextResponse } from "next/server";
import { getAllCircuits, getCircuit, getCircuitHistory, getCircuitWinners } from "@/server/services/circuits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "all";
  const season = searchParams.get("season") ? parseInt(searchParams.get("season")!, 10) : undefined;
  const circuitId = searchParams.get("circuitId");
  const maxYear = searchParams.get("maxYear") ? parseInt(searchParams.get("maxYear")!, 10) : undefined;

  try {
    let data;
    switch (action) {
      case "all":
        data = await getAllCircuits(season);
        break;
      case "one":
        if (!circuitId) return NextResponse.json({ error: "circuitId required" }, { status: 400 });
        data = await getCircuit(circuitId, season);
        if (!data) return NextResponse.json({ error: "Circuit not found" }, { status: 404 });
        break;
      case "history":
        if (!circuitId) return NextResponse.json({ error: "circuitId required" }, { status: 400 });
        data = await getCircuitHistory(circuitId, maxYear);
        if (!data || data.length === 0) return NextResponse.json({ error: "No history data available" }, { status: 404 });
        break;
      case "winners":
        if (!circuitId) return NextResponse.json({ error: "circuitId required" }, { status: 400 });
        data = await getCircuitWinners(circuitId, maxYear);
        if (!data || data.length === 0) return NextResponse.json({ error: "No winners data available" }, { status: 404 });
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("Circuits API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
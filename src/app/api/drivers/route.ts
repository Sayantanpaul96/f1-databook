// Drivers API Route
// Provides client-side access to driver data via fetch()

import { NextRequest, NextResponse } from "next/server";
import { getAllDrivers, getDriver, getDriverSeasonStats, getDriverCareer } from "@/server/services/drivers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "all";
  const season = searchParams.get("season") ? parseInt(searchParams.get("season")!, 10) : undefined;
  const driverId = searchParams.get("driverId");
  const maxYear = searchParams.get("maxYear") ? parseInt(searchParams.get("maxYear")!, 10) : undefined;

  try {
    let data;
    switch (action) {
      case "all":
        data = await getAllDrivers(season);
        break;
      case "one":
        if (!driverId) return NextResponse.json({ error: "driverId required" }, { status: 400 });
        data = await getDriver(driverId, season);
        if (!data) return NextResponse.json({ error: "Driver not found" }, { status: 404 });
        break;
      case "stats":
        if (!driverId || !season) return NextResponse.json({ error: "driverId and season required" }, { status: 400 });
        data = await getDriverSeasonStats(driverId, season);
        if (!data) return NextResponse.json({ error: "No season stats available" }, { status: 404 });
        break;
      case "career":
        if (!driverId) return NextResponse.json({ error: "driverId required" }, { status: 400 });
        data = await getDriverCareer(driverId, maxYear);
        if (!data || data.length === 0) return NextResponse.json({ error: "No career data available" }, { status: 404 });
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("Drivers API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
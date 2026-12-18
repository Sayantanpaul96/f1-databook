// Championship API Route
// Provides client-side access to championship data via fetch()

import { NextRequest, NextResponse } from "next/server";
import { getChampionshipSeason, getChampionshipStats } from "@/server/services/championship";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "stats";
  const year = searchParams.get("year") ? parseInt(searchParams.get("year")!, 10) : undefined;

  try {
    let data;
    switch (action) {
      case "season":
        if (!year) return NextResponse.json({ error: "year required" }, { status: 400 });
        data = await getChampionshipSeason(year);
        if (!data) return NextResponse.json({ error: "Championship season not found" }, { status: 404 });
        break;
      case "stats":
        data = await getChampionshipStats();
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("Championship API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
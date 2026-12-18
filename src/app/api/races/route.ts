// Races API Route
// Provides client-side access to race data via fetch()

import { NextRequest, NextResponse } from "next/server";
import { getRaceCalendar, getRace, getRaceLaps, getRacePitStops, getRaceStints, getRaceControl } from "@/server/services/races";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "calendar";
  const year = searchParams.get("year") ? parseInt(searchParams.get("year")!, 10) : undefined;
  const meetingKey = searchParams.get("meetingKey") ? parseInt(searchParams.get("meetingKey")!, 10) : undefined;
  const sessionKey = searchParams.get("sessionKey") ? parseInt(searchParams.get("sessionKey")!, 10) : undefined;
  const driverNumber = searchParams.get("driverNumber") ? parseInt(searchParams.get("driverNumber")!, 10) : undefined;

  try {
    let data;
    switch (action) {
      case "calendar":
        if (!year) return NextResponse.json({ error: "year required" }, { status: 400 });
        data = await getRaceCalendar(year);
        break;
      case "race":
        if (!meetingKey || !sessionKey) return NextResponse.json({ error: "meetingKey and sessionKey required" }, { status: 400 });
        data = await getRace(meetingKey, sessionKey);
        if (!data) return NextResponse.json({ error: "Race not found" }, { status: 404 });
        break;
      case "laps":
        if (!sessionKey) return NextResponse.json({ error: "sessionKey required" }, { status: 400 });
        data = await getRaceLaps(sessionKey, driverNumber);
        if (!data || data.length === 0) return NextResponse.json({ error: "No lap data available" }, { status: 404 });
        break;
      case "pit-stops":
        if (!sessionKey) return NextResponse.json({ error: "sessionKey required" }, { status: 400 });
        data = await getRacePitStops(sessionKey, driverNumber);
        if (!data || data.length === 0) return NextResponse.json({ error: "No pit stop data available" }, { status: 404 });
        break;
      case "stints":
        if (!sessionKey) return NextResponse.json({ error: "sessionKey required" }, { status: 400 });
        data = await getRaceStints(sessionKey, driverNumber);
        if (!data || data.length === 0) return NextResponse.json({ error: "No stint data available" }, { status: 404 });
        break;
      case "race-control":
        if (!sessionKey) return NextResponse.json({ error: "sessionKey required" }, { status: 400 });
        data = await getRaceControl(sessionKey);
        if (!data || data.length === 0) return NextResponse.json({ error: "No race control data available" }, { status: 404 });
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("Races API error:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
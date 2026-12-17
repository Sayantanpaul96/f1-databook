// Health Check Endpoint
// Obfuscated via token in URL path - set HEALTH_CHECK_TOKEN env var

import { NextRequest, NextResponse } from "next/server";
import { performHealthCheck } from "@/lib/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

function getExpectedToken(): string {
  return process.env.HEALTH_CHECK_TOKEN || "health-secret-change-me";
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const expectedToken = getExpectedToken();

  // Return 404 for wrong token (hides endpoint existence)
  if (token !== expectedToken) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const result = await performHealthCheck();

    const statusCode = result.status === "healthy" ? 200
      : result.status === "degraded" ? 200
      : 503;

    return NextResponse.json(result, { status: statusCode });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        checks: {
          openf1: { status: "error", details: "Health check crashed" },
          cache: { status: "error", details: "Health check crashed" },
          build: { status: "error", details: "Health check crashed" },
        },
        uptimeSeconds: 0,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
// Health Check Utilities
// Shared logic for application health monitoring

import { getMeetings } from "@/server/api/client";
import { getCacheStats } from "@/server/cache";

export interface HealthCheckResult {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  checks: {
    openf1: HealthCheckDetail;
    cache: HealthCheckDetail;
    build: HealthCheckDetail;
  };
  uptimeSeconds: number;
}

export interface HealthCheckDetail {
  status: "ok" | "warning" | "error";
  latencyMs?: number;
  details: string;
  entries?: number;
  memoryEstimateKb?: number;
  version?: string;
  commit?: string;
  node?: string;
}

const START_TIME = Date.now();

export async function performHealthCheck(): Promise<HealthCheckResult> {
  const checks = await Promise.allSettled([
    checkOpenF1API(),
    checkCache(),
    checkBuildInfo(),
  ]);

  const [openf1Result, cacheResult, buildResult] = checks;

  const openf1 = openf1Result.status === "fulfilled" ? openf1Result.value : {
    status: "error" as const,
    details: openf1Result.reason?.message || "OpenF1 check failed",
  };

  const cache = cacheResult.status === "fulfilled" ? cacheResult.value : {
    status: "error" as const,
    details: cacheResult.reason?.message || "Cache check failed",
  };

  const build = buildResult.status === "fulfilled" ? buildResult.value : {
    status: "error" as const,
    details: buildResult.reason?.message || "Build info check failed",
  };

  // Determine overall status
  const hasError = [openf1, cache, build].some(c => c.status === "error");
  const hasWarning = [openf1, cache, build].some(c => c.status === "warning");

  let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";
  if (hasError) overallStatus = "unhealthy";
  else if (hasWarning) overallStatus = "degraded";

  return {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks: { openf1, cache, build },
    uptimeSeconds: Math.floor((Date.now() - START_TIME) / 1000),
  };
}

async function checkOpenF1API(): Promise<HealthCheckDetail> {
  const start = Date.now();
  try {
    // Lightweight check - just fetch meetings for current year
    await getMeetings({ year: 2024, allowRateLimit: true, retries: 0 });
    const latencyMs = Date.now() - start;

    if (latencyMs > 5000) {
      return { status: "warning", latencyMs, details: `OpenF1 API slow (${latencyMs}ms)` };
    }
    return { status: "ok", latencyMs, details: "OpenF1 API responsive" };
  } catch (error) {
    const latencyMs = Date.now() - start;
    return {
      status: "error",
      latencyMs,
      details: `OpenF1 API unreachable: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

function checkCache(): HealthCheckDetail {
  try {
    const { entries, memoryEstimateKb } = getCacheStats();

    const status = entries > 1000 ? "warning" : "ok";
    const details = entries > 1000
      ? `Cache has ${entries} entries (${memoryEstimateKb} KB) - consider cleanup`
      : `Cache healthy: ${entries} entries (${memoryEstimateKb} KB)`;

    return { status, details, entries, memoryEstimateKb };
  } catch (error) {
    return {
      status: "error",
      details: `Cache check failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

function checkBuildInfo(): HealthCheckDetail {
  // Get build info from environment or package.json
  const version = process.env.npm_package_version || "0.1.0";
  const commit = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "unknown";
  const node = process.version;

  return {
    status: "ok",
    details: `v${version} @ ${commit.slice(0, 7)} on Node ${node}`,
    version,
    commit,
    node,
  };
}
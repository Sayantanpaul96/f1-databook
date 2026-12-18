# Refactor to Client-Side Data Fetching

## Context
The user wants to refactor the application so that all data fetching happens client-side via API routes, making API calls visible in the browser's network tab. Currently, all pages are Server Components that fetch data directly from server-side services at build/request time. The goal is:
- Only the base layout (Header, Footer, PageTransition) remains server-rendered
- All data fetching moves to client-side via API routes
- All pages become Client Components ("use client")
- Season selection via URL query params continues to work dynamically

## Current Architecture Analysis

### Pages Currently Doing Server-Side Data Fetching
| Page | Service Functions Called | Data Types |
|------|-------------------------|------------|
| `/` (home) | `getAllTeams`, `getChampionshipSeason`, `getAllCircuits`, `getRaceCalendar` | Teams, Championship, Circuits, Calendar |
| `/drivers` | `getAllDrivers` | Drivers |
| `/drivers/[id]` | `getDriver`, `getDriverSeasonStats`, `getDriverCareer` | Driver, Stats, Career |
| `/teams` | `getAllTeams` | Teams |
| `/teams/[id]` | `getTeam`, `getTeamSeasonStats`, `getTeamHistory` | Team, Stats, History |
| `/circuits` | `getAllCircuits` | Circuits |
| `/circuits/[id]` | `getCircuit`, `getCircuitHistory`, `getCircuitWinners` | Circuit, History, Winners |
| `/championship` | `getChampionshipStats`, `getChampionshipSeason` (for 2024) | Stats, Seasons |
| `/championship/[year]` | `getChampionshipSeason` | Season |
| `/calendar` | `getRaceCalendar` | Calendar |
| `/calendar/[year]` | `getRaceCalendar` | Calendar |
| `/races` | `getRaceCalendar` | Calendar |
| `/races/season/[year]` | `getRaceCalendar` | Calendar |
| `/races/[id]` | `getRace` | Race |
| `/races/[id]/tyres` | `getRace`, `getRaceStints` | Race, Stints |
| `/races/[id]/pit-stops` | `getRace`, `getRacePitStops` | Race, Pit Stops |
| `/races/[id]/laps` | `getRace`, `getRaceLaps` | Race, Laps |
| `/races/[id]/race-control` | `getRace`, `getRaceControl` | Race, Race Control |

### Components Already Client-Side
- `Header` - uses `useSearchParams`, `useRouter`, `usePathname` ("use client")
- `Footer` - uses `useState` for GSAP ("use client")
- `PageTransition` - uses Framer Motion ("use client")
- `AnimationProvider` - uses GSAP ("use client")

## Implementation Plan

### Phase 1: Create API Routes

Create the following API routes in `/src/app/api/`:

#### 1. `/api/teams/route.ts`
- GET: `getAllTeams(season?)`, `getTeam(teamId, season?)`, `getTeamSeasonStats(teamId, season)`, `getTeamHistory(teamId, maxYear?)`
- Query params: `season`, `teamId`, `action` (all|one|stats|history)

#### 2. `/api/drivers/route.ts`
- GET: `getAllDrivers(season?)`, `getDriver(driverId, season?)`, `getDriverSeasonStats(driverId, season)`, `getDriverCareer(driverId, maxYear?)`
- Query params: `season`, `driverId`, `action` (all|one|stats|career)

#### 3. `/api/circuits/route.ts`
- GET: `getAllCircuits(season?)`, `getCircuit(circuitId, season?)`, `getCircuitHistory(circuitId, maxYear?)`, `getCircuitWinners(circuitId, maxYear?)`
- Query params: `season`, `circuitId`, `action` (all|one|history|winners)

#### 4. `/api/races/route.ts`
- GET: `getRaceCalendar(year)`, `getRace(meetingKey, sessionKey)`, `getRaceLaps(sessionKey, driverNumber?)`, `getRacePitStops(sessionKey, driverNumber?)`, `getRaceStints(sessionKey, driverNumber?)`, `getRaceControl(sessionKey)`
- Query params: `year`, `meetingKey`, `sessionKey`, `driverNumber`, `action` (calendar|race|laps|pit-stops|stints|race-control)

#### 5. `/api/championship/route.ts`
- GET: `getChampionshipSeason(year)`, `getChampionshipStats()`
- Query params: `year`, `action` (season|stats)

### Phase 2: Convert Pages to Client Components

For each page, add `"use client"` at the top and:
1. Remove direct imports from `@/server/services/*`
2. Use `fetch()` to call the corresponding API routes
3. Use `useEffect`/`useState` or `useSWR`/`TanStack Query` for data fetching
4. Accept `searchParams` as props (already done in most pages)
5. Pass `season` from `searchParams` to API calls

### Phase 3: Update Layout

- Keep `Header`, `Footer`, `PageTransition` in root layout (already client components)
- Remove `Footer` import from individual pages (inherited from layout)
- Ensure `Suspense` boundary wraps `Header` for `useSearchParams`

### Phase 4: Handle Dynamic Params Pages

For pages with dynamic params (`[id]`, `[year]`):
- Convert to Client Components
- Use `useParams()` hook instead of `params` prop
- Fetch data client-side using the ID from params

## Files to Modify

### New API Route Files (5 files)
```
src/app/api/teams/route.ts
src/app/api/drivers/route.ts
src/app/api/circuits/route.ts
src/app/api/races/route.ts
src/app/api/championship/route.ts
```

### Page Files to Convert to Client Components (20+ files)
```
src/app/page.tsx (home)
src/app/drivers/page.tsx
src/app/drivers/[id]/page.tsx
src/app/teams/page.tsx
src/app/teams/[id]/page.tsx
src/app/circuits/page.tsx
src/app/circuits/[id]/page.tsx
src/app/championship/page.tsx
src/app/championship/[year]/page.tsx
src/app/calendar/page.tsx
src/app/calendar/[year]/page.tsx
src/app/races/page.tsx
src/app/races/season/[year]/page.tsx
src/app/races/[id]/page.tsx
src/app/races/[id]/tyres/page.tsx
src/app/races/[id]/pit-stops/page.tsx
src/app/races/[id]/laps/page.tsx
src/app/races/[id]/race-control/page.tsx
```

### Layout (1 file - already correct)
```
src/app/layout.tsx (keep as is, Header/Footer/PageTransition are client)
```

## Key Implementation Details

### API Route Pattern
```typescript
// src/app/api/teams/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getAllTeams, getTeam, getTeamSeasonStats, getTeamHistory } from "@/server/services/teams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") || "all";
  const season = searchParams.get("season") ? parseInt(searchParams.get("season")!) : undefined;
  const teamId = searchParams.get("teamId");

  try {
    let data;
    switch (action) {
      case "all":
        data = await getAllTeams(season);
        break;
      case "one":
        if (!teamId) return NextResponse.json({ error: "teamId required" }, { status: 400 });
        data = await getTeam(teamId, season);
        break;
      case "stats":
        if (!teamId || !season) return NextResponse.json({ error: "teamId and season required" }, { status: 400 });
        data = await getTeamSeasonStats(teamId, season);
        break;
      case "history":
        if (!teamId) return NextResponse.json({ error: "teamId required" }, { status: 400 });
        const maxYear = searchParams.get("maxYear") ? parseInt(searchParams.get("maxYear")!) : undefined;
        data = await getTeamHistory(teamId, maxYear);
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
```

### Client Page Pattern
```typescript
// src/app/drivers/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DriverCard } from "./_components/DriverCard";
import { Container, Section } from "@/components/ui/Container";

interface Driver {
  // ... Driver type from services
}

export default function DriversPage() {
  const searchParams = useSearchParams();
  const season = parseInt(searchParams.get("season") || "2024", 10);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDrivers() {
      setLoading(true);
      try {
        const res = await fetch(`/api/drivers?action=all&season=${season}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setDrivers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchDrivers();
  }, [season]);

  if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">...</div>; // skeleton
  if (error) return <div className="text-center py-20 text-muted-foreground">Error loading drivers</div>;

  return (
    <div className="min-h-screen bg-background">
      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Hero section */}
          <Section paddingY="xl" background="gradient">...</Section>
          <Section paddingY="xl" background="default">
            <Container size="2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {drivers.map((driver) => <DriverCard key={driver.id} driver={driver} />)}
              </div>
            </Container>
          </Section>
        </Container>
      </main>
    </div>
  );
}
```

## Verification

1. **Build**: `npm run build` - should succeed with all pages generated
2. **Dev**: `npm run dev` - visit pages, verify data loads
3. **Network Tab**: Open browser DevTools → Network tab → change season via Header dropdown → verify API calls appear (e.g., `/api/drivers?action=all&season=2023`)
4. **Functionality**: All tabs (Drivers, Teams, Circuits, Championship, Calendar, Races) should display data correctly
5. **Season Selection**: Changing season in Header should update data on all pages dynamically

## Notes

- The existing server-side services in `/src/server/services/` remain unchanged - they're called by the API routes
- This preserves all existing functionality (caching, curated data fallbacks, OpenF1 integration)
- No changes to the data layer, only the fetching layer
- Consider adding a simple loading skeleton component for better UX during client-side fetching
- The `revalidate = 3600` on API routes can be added for ISR caching if desired
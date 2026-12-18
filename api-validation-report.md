# F1 Databook - API Validation & Display Suggestions Report

**Generated:** 2026-12-18  
**Build Status:** ✅ Passing  
**Dev Server:** Running on http://localhost:3002 (or 3001)

---

## 1. Complete API Inventory

### 1.1 API Routes Summary

| Endpoint | Actions | Query Parameters | Data Source |
|----------|---------|------------------|-------------|
| `/api/teams` | `all`, `one`, `stats`, `history` | `season`, `teamId`, `maxYear` | `getAllTeams`, `getTeam`, `getTeamSeasonStats`, `getTeamHistory` |
| `/api/drivers` | `all`, `one`, `stats`, `career` | `season`, `driverId`, `maxYear` | `getAllDrivers`, `getDriver`, `getDriverSeasonStats`, `getDriverCareer` |
| `/api/circuits` | `all`, `one`, `history`, `winners` | `season`, `circuitId`, `maxYear` | `getAllCircuits`, `getCircuit`, `getCircuitHistory`, `getCircuitWinners` |
| `/api/races` | `calendar`, `race`, `laps`, `pit-stops`, `stints`, `race-control` | `year`, `meetingKey`, `sessionKey`, `driverNumber` | `getRaceCalendar`, `getRace`, `getRaceLaps`, `getRacePitStops`, `getRaceStints`, `getRaceControl` |
| `/api/championship` | `season`, `stats` | `year` | `getChampionshipSeason`, `getChampionshipStats` |

---

### 1.2 API Calls Per Page

| Page | API Calls |
|------|-----------|
| `/` (Home) | 4 calls: `/api/teams?action=all&season=2024`, `/api/championship?action=season&year=2024`, `/api/circuits?action=all`, `/api/races?action=calendar&year=2024` |
| `/drivers` | 1 call: `/api/drivers?action=all&season={season}` |
| `/drivers/[id]` | 4 calls: `/api/drivers?action=one&driverId={id}&season={season}`, `/api/drivers?action=stats&driverId={id}&season={season}`, `/api/drivers?action=career&driverId={id}&maxYear={season}` |
| `/teams` | 1 call: `/api/teams?action=all&season={season}` |
| `/teams/[id]` | 4 calls: `/api/teams?action=one&teamId={id}&season={season}`, `/api/teams?action=stats&teamId={id}&season={season}`, `/api/teams?action=history&teamId={id}&maxYear={season}` |
| `/circuits` | 1 call: `/api/circuits?action=all&season={season}` |
| `/circuits/[id]` | 3 calls: `/api/circuits?action=one&circuitId={id}&season={season}`, `/api/circuits?action=history&circuitId={id}`, `/api/circuits?action=winners&circuitId={id}` |
| `/calendar` | 1 call: `/api/races?action=calendar&year={season}` |
| `/calendar/[year]` | 1 call: `/api/races?action=calendar&year={year}` |
| `/races` | 1 call: `/api/races?action=calendar&year={season}` |
| `/races/season/[year]` | 1 call: `/api/races?action=calendar&year={year}` |
| `/races/[id]` | 1 call: `/api/races?action=race&meetingKey={mk}&sessionKey={sk}` |
| `/races/[id]/tyres` | 2 calls: `/api/races?action=race&meetingKey={mk}&sessionKey={sk}`, `/api/races?action=stints&sessionKey={sk}` |
| `/races/[id]/pit-stops` | 2 calls: `/api/races?action=race&meetingKey={mk}&sessionKey={sk}`, `/api/races?action=pit-stops&sessionKey={sk}` |
| `/races/[id]/laps` | 2 calls: `/api/races?action=race&meetingKey={mk}&sessionKey={sk}`, `/api/races?action=laps&sessionKey={sk}` |
| `/races/[id]/race-control` | 2 calls: `/api/races?action=race&meetingKey={mk}&sessionKey={sk}`, `/api/races?action=race-control&sessionKey={sk}` |
| `/championship` | 2 calls: `/api/championship?action=stats`, `/api/championship?action=season&year={season}` |
| `/championship/[year]` | 1 call: `/api/championship?action=season&year={year}` |

---

## 2. API Response vs UI Display Validation

### 2.1 Drivers API (`/api/drivers`)

**Action: `all`** - Returns `Driver[]`

| Field | Type | UI Component | Status |
|-------|------|--------------|--------|
| `id` | string | `DriverCard` key, link href | ✅ Matches |
| `number` | number | `DriverCard` badge `#{number}` | ✅ Matches |
| `code` | string | `DriverCard` code badge | ✅ Matches |
| `firstName` | string | `DriverCard` not directly shown | ✅ Available |
| `lastName` | string | `DriverCard` not directly shown | ✅ Available |
| `fullName` | string | `DriverCard` h3 | ✅ Matches |
| `broadcastName` | string | Not used in UI | ⚠️ Unused |
| `nationality` | string | `Flag` component, text | ✅ Matches |
| `dateOfBirth` | string | `DriverCard` "Born" year | ✅ Matches |
| `placeOfBirth` | string | Not shown in card | ⚠️ Unused |
| `debutYear` | number | `DriverCard` "Debut" | ✅ Matches |
| `teamName` | string | `DriverCard` "Team" | ✅ Matches |
| `teamId` | string | Not used | ⚠️ Unused |
| `championships` | number | `DriverCard` "Titles" | ✅ Matches |
| `wins` | number | `DriverCard` "Wins" | ✅ Matches |
| `podiums` | number | `DriverCard` "Podiums" | ✅ Matches |
| `poles` | number | `DriverCard` "Poles" | ✅ Matches |
| `fastestLaps` | number | Not in card, in `DriverStats` | ✅ Available |
| `points` | number | `DriverCard` "Career Points" | ✅ Matches |
| `entries` | number | `DriverStats` "Race Entries" | ✅ Available |
| `starts` | number | `DriverStats` "Race Starts" | ✅ Available |
| `careerStats` | object | `DriverStats` All-Time | ✅ Available |
| `seasonStats` | object | `DriverStats` Season | ✅ Available |
| `headshotUrl` | string | Not used | ⚠️ Unused |

**Action: `one`** - Returns single `Driver` (same structure)
**Action: `stats`** - Returns `DriverSeasonStats`
**Action: `career`** - Returns `DriverSeasonStats[]`

**Validation Issues Found:**
- ❌ **Missing `teamColour` in `DriverSeasonStats`** - The service returns `teamColour: "#666"` as fallback but UI components like `DriverSeasonResults` and `DriverTeamHistory` expect it from the service
- ❌ **`DriverSeasonStats.results.circuit`** uses `meeting.circuit_short_name` (e.g., "Monaco") but `Flag` component expects ISO country codes - **Flag will fail for circuit names**
- ⚠️ **`careerStats.totalRaces`** in service interface but UI uses `entries`/`starts` separately
- ⚠️ **Empty `headshotUrl`** for most drivers - not displayed anywhere

### 2.2 Circuits API (`/api/circuits`)

**Action: `all`** - Returns `Circuit[]`

| Field | Type | UI Component | Status |
|-------|------|--------------|--------|
| `id` | string | `CircuitCard` key, link href | ✅ Matches |
| `name` | string | `CircuitCard` title | ✅ Matches |
| `fullName` | string | `CircuitHero`, `CircuitLayout` | ✅ Matches |
| `country` | string | `CircuitCard`, `CircuitLayout` | ✅ Matches |
| `countryCode` | string | `Flag` component | ✅ Matches |
| `city` | string | `CircuitLayout` | ✅ Matches |
| `length` | number | `CircuitStats` | ✅ Matches |
| `laps` | number | `CircuitStats` | ✅ Matches |
| `corners` | number | `CircuitStats` | ✅ Matches |
| `firstGP` | number | `CircuitStats`, `CircuitLayout`, `CircuitHistory` | ✅ Matches |
| `lastGP` | number | `CircuitLayout`, `CircuitHistory` | ✅ Matches |
| `totalRaces` | number | `CircuitStats`, `CircuitLayout`, `CircuitHistory` | ✅ Matches |
| `mapUrl` | string | Not used | ⚠️ Unused |
| `layoutUrl` | string | `CircuitLayout` image | ✅ Matches |
| `imageUrl` | string | `CircuitHero` background | ✅ Matches |
| `description` | string | `CircuitLayout` | ✅ Matches |
| `altitude` | number | `CircuitStats` | ✅ Matches |
| `drsZones` | number | `CircuitStats`, `CircuitLayout` | ✅ Matches |
| `fastestLap` | object | `CircuitStats`, `CircuitLayout` | ✅ Matches |
| `lapRecord` | object | `CircuitStats`, `CircuitLayout` | ✅ Matches |
| `coordinates` | object | Not used | ⚠️ Unused |
| `type` | string | `CircuitStats` | ✅ Matches |

**Action: `history`** - Returns `CircuitSeasonStats[]`
**Action: `winners`** - Returns `CircuitWinner[]`

**Validation Issues Found:**
- ❌ **`CircuitSeasonStats.winner.time`** returns gap string (e.g., "+5.123s") not race time - UI may display incorrectly
- ❌ **`CircuitWinner.grid`** hardcoded to 1 if polePosition exists, else 0 - inaccurate
- ⚠️ **Missing `mapUrl` display** - Available but not shown in UI
- ⚠️ **`coordinates`** unused - could add map integration

### 2.3 Teams API (`/api/teams`)

**Action: `all`** - Returns `Team[]`

| Field | Type | UI Component | Status |
|-------|------|--------------|--------|
| `id` | string | `TeamCard` key | ✅ Matches |
| `name` | string | `TeamCard` title | ✅ Matches |
| `fullName` | string | Not used | ⚠️ Unused |
| `base` | string | `TeamCard` location | ✅ Matches |
| `countryCode` | string | `Flag` component | ✅ Matches |
| `teamColour` | string | `TeamCard` accent bar | ✅ Matches |
| `championships` | number | `TeamCard` | ✅ Matches |
| `wins` | number | `TeamCard` | ✅ Matches |
| `podiums` | number | `TeamCard` | ✅ Matches |
| `poles` | number | `TeamCard` | ✅ Matches |
| `fastestLaps` | number | Not in card | ⚠️ Unused |
| `points` | number | `TeamCard` | ✅ Matches |
| `entries` | number | Not in card | ⚠️ Unused |
| `firstEntry` | number | Not in card | ⚠️ Unused |
| `currentDrivers` | Driver[] | Not in card | ⚠️ Unused |

**Validation Issues Found:**
- ⚠️ **`currentDrivers`** array available but not displayed on team list or detail pages
- ⚠️ **`fastestLaps`, `entries`, `firstEntry`** available but not shown

### 2.4 Races API (`/api/races`)

**Action: `calendar`** - Returns race calendar array
**Action: `race`** - Returns single race details
**Action: `laps`** - Returns `LapData[]`
**Action: `pit-stops`** - Returns `PitStopData[]`
**Action: `stints`** - Returns `StintData[]`
**Action: `race-control`** - Returns `RaceControlMessage[]`

**Validation Issues Found:**
- ❌ **Lap data `driver_number`** used but UI components may need driver name/code lookup
- ❌ **Pit stop data** has `duration` in ms but UI may need formatted time
- ❌ **Stint data** has `compound` but no colour mapping in UI
- ❌ **Race control messages** have `category`/`flag` but UI needs icon mapping

### 2.5 Championship API (`/api/championship`)

**Action: `stats`** - Returns overall championship stats
**Action: `season`** - Returns `ChampionshipSeason` with standings

**Validation Issues Found:**
- ⚠️ **Standings driver/team objects** may need additional fields for UI

---

## 3. Critical Bugs to Fix

### 3.1 Flag Component Failures (HIGH PRIORITY)

**Issue:** The `Flag` component expects ISO 3166-1 alpha-2/3 country codes, but several places pass circuit names or driver nationalities that may not match.

| Location | Field Passed | Expected | Fix |
|----------|--------------|----------|-----|
| `DriverSeasonResults.tsx:306` | `result.circuit` (e.g., "Monaco") | Country code | Use `result.circuit` → map to country code, or use circuit-specific flag |
| `DriverSeasonResults.tsx:376` | `result.circuit` | Country code | Same |
| `DriverTeamHistory.tsx` | Not directly using Flag | - | OK |
| `CircuitLayout.tsx` | Uses `circuit.countryCode` | Country code | ✅ Correct |
| `CircuitCard.tsx` | Uses `circuit.countryCode` | Country code | ✅ Correct |
| `DriverCard.tsx` | Uses `driver.nationality` | Country code | ⚠️ May fail for "British" vs "GBR" |

**Solution:** Create a `getCountryCodeFromCircuit()` utility or pass countryCode from race data.

### 3.2 Missing `teamColour` in DriverSeasonStats

**Issue:** `DriverSeasonResults.tsx` and `DriverTeamHistory.tsx` call `getTeamColour(season.teamName)` but the service returns `teamColour: "#666"` as fallback. The `getTeamColour` function in components only knows current teams.

**Fix:** Either:
1. Add proper `teamColour` to service response, or
2. Extend `getTeamColour()` with historical team colours

### 3.3 Driver Season Stats Results Circuit Field

**Issue:** `DriverSeasonStats.results[].circuit` = `meeting.circuit_short_name` (e.g., "Monaco") not a country code.

**Fix:** Add `circuitCountryCode` to results or fetch from circuit data.

---

## 4. Display Style Improvement Suggestions

### 4.1 Loading States & Skeletons (HIGH IMPACT)

| Current | Suggested |
|---------|-----------|
| Basic pulse animation on cards | **Shimmer skeletons matching content layout** - skeleton for each card type (DriverCard, CircuitCard, TeamCard) with same grid structure |
| Full page loading | **Progressive loading** - load hero first, then grid, then details |
| No loading for sub-sections | **Section-level skeletons** - e.g., DriverStats shows 8 stat cards, skeleton each |

**Implementation:**
```tsx
// Create reusable Skeleton components per card type
function DriverCardSkeleton() { /* matches DriverCard layout */ }
function CircuitCardSkeleton() { /* matches CircuitCard layout */ }
function StatCardSkeleton() { /* matches StatCard layout */ }
```

### 4.2 Empty States (HIGH IMPACT)

| Current | Suggested |
|---------|-----------|
| "No data available" text | **Illustrated empty states** with context-aware messaging and actions |
| Generic retry button | **Specific guidance** - "No 2023 data for this driver - try 2024" |

**Example:**
```tsx
function EmptyState({ 
  icon, 
  title, 
  description, 
  actionLabel, 
  onAction 
}) {
  return (
    <div className="text-center py-16">
      <div className="p-4 bg-muted/50 rounded-2xl w-fit mx-auto mb-6">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-sm mx-auto">{description}</p>
      {actionLabel && (
        <button onClick={onAction} className="px-4 py-2 bg-accent text-accent-foreground rounded-lg">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
```

### 4.3 Data Density Toggle (MEDIUM IMPACT)

**Add view density selector** for data-heavy tables (DriverSeasonResults, DriverTeamHistory, CircuitHistory):

- **Compact** - smaller padding, smaller text, more rows visible
- **Comfortable** (default) - current spacing
- **Spacious** - larger padding, easier reading

```tsx
const DENSITY_CLASSES = {
  compact: "px-2 py-1.5 text-sm",
  comfortable: "px-3 py-2 text-sm",
  spacious: "px-4 py-3 text-base",
};
```

### 4.4 Race Timeline Visualization (HIGH IMPACT for Race Pages)

**Replace simple tables** with visual timeline for:
- `/races/[id]/laps` - Lap time chart per driver
- `/races/[id]/pit-stops` - Pit stop timeline with stint visualization
- `/races/[id]/tyres` - Tyre strategy timeline (already partially done)

**Libraries:** Use `recharts` or `victory` (already in deps?) for sparklines/timelines.

### 4.5 Comparison Mode (MEDIUM IMPACT)

**Add side-by-side comparison** for:
- Drivers: Compare 2 drivers' career stats, season stats, head-to-head
- Teams: Compare 2 teams' season performance
- Circuits: Compare circuit stats

**UI Pattern:** Toggle "Compare" mode → select second entity → split view

### 4.6 Enhanced Statistics Cards (LOW-MEDIUM IMPACT)

**Current:** Basic Counter with number + label
**Enhanced:**
- Trend indicator (↑↓ vs previous season)
- Percentile badge (e.g., "Top 10%")
- Visual bar for relative comparison
- Tooltip with explanation on hover

### 4.7 Image Optimization (MEDIUM IMPACT)

| Current | Suggested |
|---------|-----------|
| Direct image URLs | **Next.js Image** with `priority` for hero, `placeholder="blur"` for cards |
| No fallbacks | **Blur placeholders** using base64 data URLs |
| Fixed sizes | **Responsive sizes** with `sizes` prop |

### 4.8 Keyboard Navigation & Accessibility (HIGH IMPACT)

- Add `tabIndex` and keyboard handlers for all interactive cards
- Focus visible states with team-colour outline
- ARIA labels for icon-only buttons
- Skip links for main content

---

## 5. Priority Matrix

| Priority | Task | Effort | Impact |
|----------|------|--------|--------|
| **P0** | Fix Flag component failures (circuit names passed as country codes) | Low | High - crashes |
| **P0** | Fix missing `teamColour` in DriverSeasonStats | Low | High - broken UI |
| **P1** | Add shimmer skeletons for all card types | Medium | High - perceived perf |
| **P1** | Add illustrated empty states | Low | High - UX |
| **P1** | Add data density toggle for tables | Medium | Medium - power users |
| **P2** | Race timeline visualizations (laps, pit stops, tyres) | High | High - differentiation |
| **P2** | Comparison mode for drivers/teams | High | Medium - engagement |
| **P3** | Enhanced stat cards with trends/percentiles | Medium | Low-Medium |
| **P3** | Next.js Image optimization | Medium | Medium - Core Web Vitals |
| **P3** | Keyboard navigation & a11y | Medium | High - compliance |

---

## 6. Quick Wins (Can do today)

1. **Fix Flag crashes** - Map circuit short names to country codes in `DriverSeasonResults`
2. **Add `teamColour` fallback** - Extend `getTeamColour()` with historical teams
3. **Add skeleton components** - Copy existing card structure, replace content with shimmer divs
4. **Improve empty states** - Replace text with illustrated empty state component
5. **Add density toggle** - CSS variable approach, minimal JS

---

## 7. Files to Modify for Quick Wins

| File | Change |
|------|--------|
| `src/app/drivers/[id]/_components/DriverSeasonResults.tsx` | Fix Flag: map circuit→countryCode; add teamColour fallback |
| `src/app/drivers/[id]/_components/DriverTeamHistory.tsx` | Add teamColour fallback |
| `src/app/_components/Skeletons.tsx` | **New file** - DriverCardSkeleton, CircuitCardSkeleton, TeamCardSkeleton, StatCardSkeleton |
| `src/app/_components/EmptyState.tsx` | **New file** - Reusable illustrated empty state |
| `src/app/drivers/page.tsx` | Use DriverCardSkeleton, EmptyState |
| `src/app/circuits/page.tsx` | Use CircuitCardSkeleton, EmptyState |
| `src/app/teams/page.tsx` | Use TeamCardSkeleton, EmptyState |

---

## 8. API Response Type Definitions (for reference)

### Driver (from `/api/drivers?action=all`)
```typescript
interface Driver {
  id: string;
  number: number;
  code: string;
  firstName: string;
  lastName: string;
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
  entries: number;
  starts: number;
  currentTeamId?: string;
  careerStats: { championships: number; wins: number; podiums: number; poles: number; points: number; fastestLaps: number; dnfs: number; totalRaces: number; };
  seasonStats: { position: number; points: number; wins: number; podiums: number; poles: number; fastestLaps: number; dnfs: number; races: number; } | null;
  headToHead: Record<string, unknown>;
  headshotUrl?: string;
}
```

### Circuit (from `/api/circuits?action=all`)
```typescript
interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number;
  laps: number;
  corners: number;
  firstGP: number;
  lastGP: number;
  totalRaces: number;
  mapUrl?: string;
  layoutUrl?: string;
  imageUrl?: string;
  description: string;
  altitude: number;
  drsZones: number;
  fastestLap?: { time: string; driver: string; year: number; team: string; };
  lapRecord?: { time: string; driver: string; year: number; team: string; };
  coordinates: { lat: number; lng: number; };
  type: "permanent" | "street" | "road";
}
```

### Team (from `/api/teams?action=all`)
```typescript
interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  countryCode: string;
  teamColour: string;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  points: number;
  entries: number;
  firstEntry: number;
  currentDrivers: Driver[];
}
```

---

*End of Report*

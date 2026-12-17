# Graph Report - f1-databook  (2026-12-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 749 nodes · 1989 edges · 35 communities (33 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 19,503 input · 2,211 output

## Graph Freshness
- Built from commit: `2fe16843`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Driver Page Data
- UI Components & Animations
- OpenF1 Validation Schemas
- Race Components
- Team Car Gallery
- Circuit Layout Components
- Driver Hero & Results
- OpenF1 API Client
- Race Data Fetching
- Loading & State Components
- Package Configuration
- TypeScript Configuration
- Layout Components
- Calendar Pages
- Races & Season Pages
- Animation & Transitions
- Card Component Library
- Dev Dependencies
- Framer Motion Animations
- Drivers & Teams Pages
- Production Dependencies
- Championship Pages
- Caching Utilities
- Utility Functions
- Championship Season Pages
- Tyre Strategy Pages
- Parallax Components
- Root Layout & Globals
- Pit Stops Pages
- Race Control Pages
- Circuits Listing Page
- Historical Seasons Data
- Package Scripts
- ESLint Configuration
- Track Conditions Data

## God Nodes (most connected - your core abstractions)
1. `Container` - 61 edges
2. `cn()` - 48 edges
3. `react` - 45 edges
4. `Header()` - 38 edges
5. `Section` - 38 edges
6. `gsap` - 37 edges
7. `Card` - 37 edges
8. `Footer()` - 36 edges
9. `Flag` - 35 edges
10. `next` - 30 edges

## Surprising Connections (you probably didn't know these)
- `TeamDriverLineupProps` --references--> `Team`  [EXTRACTED]
  src/app/teams/[id]/_components/TeamDriverLineup.tsx → src/server/services/teams.ts
- `generateStaticParams()` --calls--> `getRaceCalendar()`  [EXTRACTED]
  src/app/races/[id]/page.tsx → src/server/services/races.ts
- `Grid` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/Container.tsx → src/lib/utils.ts
- `Stack` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/Container.tsx → src/lib/utils.ts
- `EmptyState` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/StateDisplays.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (35 total, 2 thin omitted)

### Community 0 - "Driver Page Data"
Cohesion: 0.06
Nodes (84): DriverPageProps, dynamic, getDriverPageData(), revalidate, getHomepageData(), FetchOptions, getChampionshipDrivers(), getChampionshipTeams() (+76 more)

### Community 1 - "UI Components & Animations"
Cohesion: 0.06
Nodes (59): nextConfig, gsap, lucide-react, next, react, CalendarCardProps, CircuitHero(), StatItem() (+51 more)

### Community 2 - "OpenF1 Validation Schemas"
Cohesion: 0.04
Nodes (43): CarData, CarDataArraySchema, CarDataSchema, ChampionshipDriver, ChampionshipDriversArraySchema, ChampionshipDriverSchema, ChampionshipTeam, ChampionshipTeamsArraySchema (+35 more)

### Community 3 - "Race Components"
Cohesion: 0.10
Nodes (35): formatLapTime(), RaceFastestLaps(), RaceFastestLapsProps, formatLapTime(), getCountryCode(), RaceHero(), RaceHeroProps, formatDuration() (+27 more)

### Community 4 - "Team Car Gallery"
Cohesion: 0.10
Nodes (34): TeamCardProps, CarCard(), CarDetailModal(), LiverySwatch(), TEAM_CARS, TeamCarGallery(), TeamCarGalleryProps, TimelineCarCard() (+26 more)

### Community 5 - "Circuit Layout Components"
Cohesion: 0.11
Nodes (33): CircuitCardProps, CircuitHeroProps, CircuitHistory(), CircuitHistoryProps, SummaryCard(), CircuitInfo(), CircuitLayout(), CircuitLayoutProps (+25 more)

### Community 6 - "Driver Hero & Results"
Cohesion: 0.12
Nodes (27): DriverCardProps, BioItem(), DriverHero(), DriverHeroProps, getTeamColour(), StatValue(), DriverSeasonResults(), DriverSeasonResultsProps (+19 more)

### Community 7 - "OpenF1 API Client"
Cohesion: 0.14
Nodes (24): fetchOpenF1(), getCarData(), getIntervals(), getLaps(), getLocationData(), getSessionResults(), getStartingGrid(), OpenF1CarData (+16 more)

### Community 8 - "Race Data Fetching"
Cohesion: 0.10
Nodes (25): getPitStops(), getRaceControl(), getStints(), getWeather(), fetchDriverLaps(), fetchPitStops(), fetchRaceControl(), fetchStints() (+17 more)

### Community 9 - "Loading & State Components"
Cohesion: 0.09
Nodes (23): InlineLoader(), InlineLoaderProps, Loader, LoaderProps, PageLoader(), PageLoaderProps, sizeStyles, EmptyState (+15 more)

### Community 10 - "Package Configuration"
Cohesion: 0.10
Nodes (19): name, private, version, jsdom, lenis, playwright, @playwright/test, react-dom (+11 more)

### Community 11 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "Layout Components"
Cohesion: 0.11
Nodes (17): alignStyles, backgroundStyles, columnsStyles, ContainerProps, directionStyles, gapStyles, gapStylesStack, Grid (+9 more)

### Community 13 - "Calendar Pages"
Cohesion: 0.24
Nodes (12): CalendarCard(), CalendarPage(), getCalendarData(), metadata, revalidate, CalendarSeasonPage(), CalendarSeasonPageProps, getCalendarData() (+4 more)

### Community 14 - "Races & Season Pages"
Cohesion: 0.17
Nodes (11): RaceCard(), getRacesData(), metadata, RacesPage(), revalidate, getRacesData(), RaceSeasonPage(), RaceSeasonPageProps (+3 more)

### Community 15 - "Animation & Transitions"
Cohesion: 0.16
Nodes (14): useReducedMotion(), CounterComponent, ImageRevealComponent, ImageRevealProps, variantStyles, AnimatePresenceWrapper(), PageTransition, CircuitSVG (+6 more)

### Community 16 - "Card Component Library"
Cohesion: 0.17
Nodes (15): CardContent, CardContentProps, CardDescription, CardDescriptionProps, CardFooter, CardFooterProps, CardHeader, CardHeaderProps (+7 more)

### Community 17 - "Dev Dependencies"
Cohesion: 0.13
Nodes (15): devDependencies, eslint, eslint-config-next, jsdom, playwright, @playwright/test, tailwindcss, @tailwindcss/turbopack (+7 more)

### Community 18 - "Framer Motion Animations"
Cohesion: 0.13
Nodes (14): framer-motion, AnimatePresenceProps, clipReveal, fadeInDown, fadeInLeft, fadeInRight, fadeInUp, PageTransitionProps (+6 more)

### Community 19 - "Drivers & Teams Pages"
Cohesion: 0.21
Nodes (12): DriverCard(), DriversPage(), getDriversData(), revalidate, TeamCard(), getTeamsData(), revalidate, TeamsPage() (+4 more)

### Community 20 - "Production Dependencies"
Cohesion: 0.17
Nodes (12): dependencies, clsx, framer-motion, gsap, lenis, lucide-react, next, react (+4 more)

### Community 21 - "Championship Pages"
Cohesion: 0.24
Nodes (11): ChampionshipPage(), ChampionshipSeasonData, getChampionshipData(), metadata, RECENT_SEASONS, RecordCard(), revalidate, SeasonChampionCard() (+3 more)

### Community 22 - "Caching Utilities"
Cohesion: 0.17
Nodes (4): CACHE_TAGS, cacheKeys, CacheOptions, memoryCache

### Community 24 - "Championship Season Pages"
Cohesion: 0.25
Nodes (8): ChampionshipSeasonPage(), ChampionshipSeasonPageProps, getChampionshipData(), getFlagEmoji(), RaceCalendarTable(), revalidate, StandingsTable(), STATIC_SEASONS

### Community 25 - "Tyre Strategy Pages"
Cohesion: 0.33
Nodes (8): dynamic, generateMetadata(), getCompoundColor(), getRaceData(), RaceTyresPage(), RaceTyresPageProps, revalidate, getRaceStints()

### Community 26 - "Parallax Components"
Cohesion: 0.25
Nodes (8): Parallax, ParallaxComponent, ParallaxContainer(), ParallaxContainerProps, ParallaxLayer, ParallaxLayerComponent, ParallaxLayerProps, ParallaxProps

### Community 27 - "Root Layout & Globals"
Cohesion: 0.25
Nodes (5): anton, ibmPlexMono, inter, metadata, viewport

### Community 28 - "Pit Stops Pages"
Cohesion: 0.36
Nodes (7): dynamic, generateMetadata(), getRaceData(), RacePitStopsPage(), RacePitStopsPageProps, revalidate, getRacePitStops()

### Community 29 - "Race Control Pages"
Cohesion: 0.36
Nodes (7): dynamic, generateMetadata(), getRaceData(), RaceControlPage(), RaceControlPageProps, revalidate, getRaceControl()

### Community 30 - "Circuits Listing Page"
Cohesion: 0.47
Nodes (5): CircuitCard(), CircuitsPage(), metadata, revalidate, Section

### Community 32 - "Package Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 33 - "ESLint Configuration"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

### Community 34 - "Track Conditions Data"
Cohesion: 0.50
Nodes (4): getTrackConditions(), fetchTrackConditions(), validateTrackConditions(), getRaceTrackConditions()

## Knowledge Gaps
- **15 isolated node(s):** `jsdom`, `lenis`, `playwright`, `@playwright/test`, `react-dom` (+10 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 303 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `UI Components & Animations` to `Race Components`, `Team Car Gallery`, `Circuit Layout Components`, `Driver Hero & Results`, `Loading & State Components`, `Package Configuration`, `Layout Components`, `Races & Season Pages`, `Animation & Transitions`, `Card Component Library`, `Parallax Components`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **What connects `jsdom`, `lenis`, `playwright` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Driver Page Data` be split into smaller, more focused modules?**
  _Cohesion score 0.058333333333333334 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `Card Component Library` to `UI Components & Animations`, `Team Car Gallery`, `Circuit Layout Components`, `Loading & State Components`, `Layout Components`, `Calendar Pages`, `Races & Season Pages`, `Animation & Transitions`, `Framer Motion Animations`, `Utility Functions`, `Parallax Components`, `Circuits Listing Page`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `UI Components & Animations` be split into smaller, more focused modules?**
  _Cohesion score 0.059921710328214396 - nodes in this community are weakly interconnected._
- **Why does `next` connect `UI Components & Animations` to `Driver Page Data`, `Race Components`, `Team Car Gallery`, `Circuit Layout Components`, `Driver Hero & Results`, `Package Configuration`, `Calendar Pages`, `Races & Season Pages`, `Drivers & Teams Pages`, `Championship Pages`, `Championship Season Pages`, `Tyre Strategy Pages`, `Root Layout & Globals`, `Pit Stops Pages`, `Race Control Pages`, `Circuits Listing Page`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `OpenF1 Validation Schemas` be split into smaller, more focused modules?**
  _Cohesion score 0.0392156862745098 - nodes in this community are weakly interconnected._
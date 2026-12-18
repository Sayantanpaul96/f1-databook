"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GlassCard, GlassBadge, GlassTabs, GlassLoadingState, GlassErrorState, GlassEmptyState } from "@/components/ui";
import { Container, Section } from "@/components/ui/Container";
import { Footer } from "@/components/layout/Footer";
import { Flag } from "@/components/ui/Flag";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertTriangle, Info } from "lucide-react";

// SVG Icon Components
function SvgWeather({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
  );
}

function SvgTemperature({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function SvgTrackTemp({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
    </svg>
  );
}

function SvgHumidity({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function SvgTimerIcon({ className = "w-5 h-5", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface RaceResult {
  position: number;
  driverId: string;
  driverNumber: number;
  driverName: string;
  driverCode: string;
  teamId: string;
  teamName: string;
  teamColour: string;
  nationality: string;
  laps: number;
  gap: string;
  interval: string;
  status: string;
  points: number;
  grid: number;
  fastestLap: boolean;
  fastestLapTime?: number;
  fastestLapLap?: number;
  pitStops: number;
  tyreStrategy: Array<{ compound: string; laps: number; stint: number }>;
}

interface RaceSession {
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  location: string;
  date: string;
  year: number;
  round: number;
  totalLaps: number;
  raceDistance: number;
  results: RaceResult[];
  fastestLap: {
    driver: string;
    team: string;
    time: number;
    lap: number;
  } | null;
  polePosition: {
    driver: string;
    team: string;
    time: number;
  } | null;
  weather: {
    airTemp: number;
    trackTemp: number;
    humidity: number;
    condition: string;
  } | null;
  safetyCars: number;
  redFlags: number;
  attendance?: number;
}

function RaceHero({ race }: { race: RaceSession }) {
  const heroRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-title", { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" });
      gsap.from(".hero-meta", { opacity: 0, y: 20, duration: 0.6, delay: 0.2, ease: "power3.out" });
      gsap.from(".stat-item", {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.1,
        delay: 0.4,
        ease: "power3.out",
      });

      ScrollTrigger.create({
        trigger: hero,
        start: "top 80%",
        onEnter: () => {
          gsap.from(".stat-value", {
            opacity: 0,
            scale: 0.8,
            duration: 0.6,
            stagger: 0.05,
            ease: "back.out(1.7)",
          });
        },
        once: true,
      });
    }, hero);

    return () => ctx.revert();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const circuitSlug = race.circuit.toLowerCase().replace(/\s+/g, "-");

  return (
    <section ref={heroRef} className="relative min-h-[60vh] flex items-end" style={{ background: `linear-gradient(135deg, rgba(245,34,50,0.08) 0%, transparent 50%, rgba(25,25,31,0.9) 100%)` }}>
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full blur-[200px] opacity-20" style={{ background: "var(--color-accent-primary)" }} />
      </div>

      <Container size="2xl">
        <div className="relative z-10 w-full pb-16 md:pb-24">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-8">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4 hero-meta">
                <GlassBadge variant="team" size="sm" team="custom" teamAccent="#DC143C">
                  Race
                </GlassBadge>
                <span className="text-body-sm text-secondary uppercase tracking-wider">{race.year} Season • Round {race.round}</span>
              </div>
              <h1 className="font-display-bold text-display-xl md:text-display-2xl lg:text-display-3xl text-primary hero-title leading-tight mb-2">
                {race.name}
              </h1>
              <p className="text-body-lg md:text-heading-sm text-secondary hero-meta max-w-xl">
                {race.circuit}, {race.country} • {formatDate(race.date)}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 hero-meta">
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}/tyres`}
                className="glass-link px-5 py-2.5 rounded-xl font-medium text-body-sm transition-all"
              >
                Tyre Strategy
              </Link>
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}/pit-stops`}
                className="glass-link px-5 py-2.5 rounded-xl font-medium text-body-sm transition-all"
              >
                Pit Stops
              </Link>
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}/laps`}
                className="glass-link px-5 py-2.5 rounded-xl font-medium text-body-sm transition-all"
              >
                Lap Times
              </Link>
              <Link
                href={`/races/${race.meetingKey}-${race.sessionKey}/race-control`}
                className="glass-link px-5 py-2.5 rounded-xl font-medium text-body-sm transition-all"
              >
                Race Control
              </Link>
            </div>
          </div>

          {/* Key Stats */}
          <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4" role="list">
            <StatItem label="Laps" value={race.totalLaps} />
            <StatItem label="Distance" value={`${race.raceDistance} km`} />
            <StatItem label="Winner" value={race.results[0]?.driverCode || "—"} />
            <StatItem label="Pole" value={race.polePosition?.driver || "—"} />
            <StatItem label="Fastest Lap" value={race.fastestLap?.driver || "—"} />
            <StatItem label="Safety Cars" value={race.safetyCars} />
          </div>
        </div>
      </Container>
    </section>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="stat-item glass rounded-2xl p-4 md:p-6 text-center" role="listitem">
      <div className="stat-value font-display-bold text-display-sm md:text-display-md text-primary tabular-nums mb-1">
        {value}
      </div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </div>
  );
}

function RaceResultsTable({ race }: { race: RaceSession }) {
  const tableRef = useRef<any>(null);

  useEffect(() => {
    const table = tableRef.current;
    if (!table) return;

    gsap.from(".result-row", {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger: 0.03,
      ease: "power3.out",
      scrollTrigger: {
        trigger: table,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  const getStatusStyle = (status: string) => {
    if (status === "Finished") return { bg: "bg-green-500/20", text: "text-green-400" };
    if (status.includes("Collision") || status.includes("Accident")) return { bg: "bg-red-500/20", text: "text-red-400" };
    if (status.includes("Mechanical") || status.includes("Engine") || status.includes("Gearbox")) return { bg: "bg-amber-500/20", text: "text-amber-400" };
    return { bg: "bg-white/10", text: "text-white/70" };
  };

  return (
    <GlassCard ref={tableRef} className="overflow-hidden" padding="none" strong>
      <div className="overflow-x-auto">
        <table className="w-full text-body-sm">
          <thead>
            <tr className="text-left text-secondary border-b border-border-hairline bg-obsidian-900/50">
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Pos</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Driver</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro">Team</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Grid</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Laps</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Gap / Interval</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Points</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Status</th>
              <th className="pb-3 px-6 font-semibold uppercase tracking-wider text-micro text-center">Fastest</th>
            </tr>
          </thead>
          <tbody>
            {race.results.map((result) => {
              const isPodium = result.position <= 3;
              const positionColour = result.position === 1 ? "#FFD700" : result.position === 2 ? "#C0C0C0" : result.position === 3 ? "#CD7F32" : null;
              const statusStyle = getStatusStyle(result.status);

              return (
                <tr key={result.driverId} className="result-row border-b border-border-hairline/50 hover:bg-white/5">
                  <td className="py-4 px-6">
                    {isPodium ? (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full text-body font-bold" style={{ background: positionColour || "#666", color: result.position === 1 ? "#000" : "#fff" }}>
                        {result.position}
                      </span>
                    ) : (
                      <span className="glass text-primary border-border-hairline inline-flex items-center justify-center w-8 h-8 rounded-full text-body font-bold">
                        {result.position}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <Flag code={result.nationality} size="sm" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display-bold text-heading-md text-primary">{result.driverCode}</span>
                          {result.fastestLap && (
                            <GlassBadge variant="team" size="sm" team="custom" teamAccent="#00D2BE" className="gap-1">
                              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#00D2BE" }} />
                              FL
                            </GlassBadge>
                          )}
                        </div>
                        <div className="text-body-sm text-secondary">{result.driverName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: result.teamColour }} />
                      <span className="font-medium text-primary">{result.teamName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-center text-secondary font-mono-tabular">{result.grid}</td>
                  <td className="py-4 px-6 text-center font-mono-tabular font-medium text-primary">{result.laps}</td>
                  <td className="py-4 px-6 text-center font-mono-tabular text-secondary">
                    {result.position === 1 ? "Winner" : result.gap}
                  </td>
                  <td className="py-4 px-6 text-center font-mono-tabular font-bold text-primary">{result.points}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`inline-flex items-center px-3 py-1 rounded text-label font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                      {result.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    {result.fastestLap && (
                      <GlassBadge variant="team" size="sm" team="custom" teamAccent="#00D2BE" className="gap-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#00D2BE" }} />
                        FL
                      </GlassBadge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}

function RaceInfo({ race }: { race: RaceSession }) {
  return (
    <GlassCard className="p-6" hover strong>
      <h3 className="font-display-bold text-heading-lg text-primary mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        Race Information
      </h3>
      <dl className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <dt className="text-secondary">Date</dt>
          <dd className="text-primary font-medium">{new Date(race.date).toLocaleDateString("en-GB", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</dd>
          <dt className="text-secondary">Circuit</dt>
          <dd className="text-primary font-medium">{race.circuit}</dd>
          <dt className="text-secondary">Location</dt>
          <dd className="text-primary font-medium">{race.location}, {race.country}</dd>
          <dt className="text-secondary">Total Laps</dt>
          <dd className="text-primary font-medium tabular-nums">{race.totalLaps}</dd>
          <dt className="text-secondary">Race Distance</dt>
          <dd className="text-primary font-medium">{race.raceDistance} km</dd>
          <dt className="text-secondary">Safety Cars</dt>
          <dd className="text-primary font-medium tabular-nums">{race.safetyCars}</dd>
          <dt className="text-secondary">Red Flags</dt>
          <dd className="text-primary font-medium tabular-nums">{race.redFlags}</dd>
          {race.attendance && (
            <>
              <dt className="text-secondary">Attendance</dt>
              <dd className="text-primary font-medium tabular-nums">{race.attendance.toLocaleString()}</dd>
            </>
          )}
        </div>
      </dl>
    </GlassCard>
  );
}

function RaceWeather({ race }: { race: RaceSession }) {
  if (!race.weather) {
    return (
      <GlassCard className="p-6" hover strong>
        <h3 className="font-display-bold text-heading-lg text-primary mb-4 flex items-center gap-2">
          <SvgWeather className="w-5 h-5 text-[var(--color-accent-primary)]" />
          Weather
        </h3>
        <p className="text-secondary">Weather data not available for this race.</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6" hover strong>
      <h3 className="font-display-bold text-heading-lg text-primary mb-4 flex items-center gap-2">
        <SvgWeather className="w-5 h-5 text-[var(--color-accent-primary)]" />
        Weather Conditions
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <WeatherItem label="Air Temp" value={`${race.weather.airTemp}°C`} icon={<SvgTemperature />} />
        <WeatherItem label="Track Temp" value={`${race.weather.trackTemp}°C`} icon={<SvgTrackTemp />} />
        <WeatherItem label="Humidity" value={`${race.weather.humidity}%`} icon={<SvgHumidity />} />
        <WeatherItem label="Condition" value={race.weather.condition} icon={<SvgWeather />} />
      </div>
    </GlassCard>
  );
}

function WeatherItem({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="glass rounded-xl p-4 text-center">
      <div className="text-[var(--color-accent-primary)] mb-2">{icon}</div>
      <div className="font-display-bold text-heading-sm text-primary">{value}</div>
      <div className="text-micro text-secondary uppercase tracking-wider">{label}</div>
    </div>
  );
}

function RaceFastestLaps({ race }: { race: RaceSession }) {
  const sectionRef = useRef<any>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.from(".fl-row", {
      opacity: 0,
      y: 20,
      duration: 0.5,
      stagger: 0.05,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
        once: true,
      },
    });
  }, []);

  if (!race.fastestLap) {
    return (
      <GlassCard ref={sectionRef} className="p-6" strong>
        <h3 className="font-display-bold text-heading-lg text-primary mb-4 flex items-center gap-2">
          <SvgTimerIcon className="w-5 h-5 text-[var(--color-accent-primary)]" />
          Fastest Lap
        </h3>
        <p className="text-secondary">Fastest lap data not available for this race.</p>
      </GlassCard>
    );
  }

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = ((ms % 60000) / 1000).toFixed(3);
    return `${minutes}:${seconds.padStart(6, "0")}`;
  };

  return (
    <GlassCard ref={sectionRef} className="p-6" strong>
      <h3 className="font-display-bold text-heading-lg text-primary mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-[var(--color-accent-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Fastest Lap
      </h3>
      <div className="grid md:grid-cols-4 gap-4">
        <div className="fl-row glass rounded-xl p-4 text-center md:col-span-2">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#00D2BE" }} />
            <span className="font-display-bold text-heading-md text-primary">{race.fastestLap.driver}</span>
            <span className="text-secondary">•</span>
            <span className="text-secondary">{race.fastestLap.team}</span>
          </div>
          <div className="font-display-bold text-display-lg text-primary tabular-nums" style={{ color: "#00D2BE" }}>
            {formatTime(race.fastestLap.time)}
          </div>
          <div className="text-body-sm text-secondary mt-1">Lap {race.fastestLap.lap}</div>
        </div>
        <div className="fl-row glass rounded-xl p-4 text-center">
          <div className="font-display-bold text-display-sm text-primary tabular-nums mb-1">{race.fastestLap.lap}</div>
          <div className="text-micro text-secondary uppercase tracking-wider">Lap Number</div>
        </div>
        <div className="fl-row glass rounded-xl p-4 text-center">
          <div className="font-display-bold text-display-sm text-primary tabular-nums mb-1">{race.results[0]?.driverCode === race.fastestLap.driver ? "Winner" : "—"}</div>
          <div className="text-micro text-secondary uppercase tracking-wider">Race Position</div>
        </div>
      </div>
    </GlassCard>
  );
}

function RacePageContent() {
  const params = useParams();
  const id = params.id as string;
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  const [race, setRace] = useState<RaceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRace() {
      setLoading(true);
      setError(null);
      setNotFoundError(null);
      try {
        const res = await fetch(`/api/races?action=race&meetingKey=${meetingKey}&sessionKey=${sessionKey}`);

        if (res.status === 404) {
          const errData = await res.json();
          setNotFoundError(errData.error || "Race not found");
          setLoading(false);
          return;
        }
        if (!res.ok) throw new Error("Failed to fetch race");

        const data = await res.json();
        if (!data) {
          setNotFoundError("Race not found");
          return;
        }
        setRace(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    if (!isNaN(meetingKey) && !isNaN(sessionKey)) {
      fetchRace();
    }
  }, [meetingKey, sessionKey]);

  if (loading || isNaN(meetingKey) || isNaN(sessionKey)) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="animate-pulse space-y-8 px-6">
            <div className="h-64 bg-[var(--color-surface-base)]/50 rounded-2xl" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="h-96 bg-[var(--color-surface-base)]/50 rounded-2xl" />
                <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
              </div>
              <div className="space-y-6">
                <div className="h-64 bg-[var(--color-surface-base)]/50 rounded-2xl" />
                <div className="h-48 bg-[var(--color-surface-base)]/50 rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-border-hairline" style={{ background: "rgba(245,34,50,0.1)" }}>
              <AlertTriangle className="w-10 h-10 text-[var(--color-accent-primary)] mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">Failed to Load Data</h1>
            <p className="text-secondary mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[var(--color-accent-primary)] text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              Retry
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFoundError || !race) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-main)]">
        <main className="flex-1 pt-16">
          <div className="max-w-2xl mx-auto px-6 py-20 text-center">
            <div className="p-4 glass rounded-2xl w-fit mx-auto mb-6 border border-border-hairline">
              <Info className="w-10 h-10 text-secondary mx-auto mb-3" />
            </div>
            <h1 className="font-display-bold text-2xl text-primary mb-3">No Data Available</h1>
            <p className="text-secondary mb-6">
              {notFoundError || "No race data found for this selection."}
            </p>
            <p className="text-sm text-secondary/70 mb-8">
              The race may not have occurred yet or data is not available.
            </p>
            <Link
              href="/races"
              className="inline-flex items-center gap-2 px-6 py-3 glass rounded-xl font-medium text-secondary border border-border-hairline hover:border-[var(--color-accent-primary)]/50 hover:bg-[var(--color-accent-primary)]/10 transition-all"
            >
              ← Back to Races
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)]">
      <main className="flex-1 pt-16">
        <RaceHero race={race} />

        <Section paddingY="xl">
          <Container size="2xl">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <RaceResultsTable race={race} />
                <RaceFastestLaps race={race} />
              </div>
              <div className="space-y-6">
                <RaceInfo race={race} />
                <RaceWeather race={race} />
              </div>
            </div>
          </Container>
        </Section>

        <Section paddingY="xl" className="bg-obsidian-900/50">
          <Container size="2xl">
            <div className="text-center">
              <h2 className="font-display-bold text-display-sm text-primary mb-4">
                More Race Details
              </h2>
              <p className="text-secondary mb-8 max-w-2xl mx-auto">
                Explore detailed pit stop analysis, lap-by-lap timing, track conditions, and race control messages.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/laps`}
                  className="glass-link px-6 py-3 rounded-xl text-body-sm font-medium transition-all"
                >
                  Lap Times
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/pit-stops`}
                  className="glass-link px-6 py-3 rounded-xl text-body-sm font-medium transition-all"
                >
                  Pit Stops
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/tyres`}
                  className="glass-link px-6 py-3 rounded-xl text-body-sm font-medium transition-all"
                >
                  Tyre Strategy
                </Link>
                <Link
                  href={`/races/${race.meetingKey}-${race.sessionKey}/race-control`}
                  className="glass-link px-6 py-3 rounded-xl text-body-sm font-medium transition-all"
                >
                  Race Control
                </Link>
              </div>
            </div>
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}

import { useRef } from "react";

export default function RacePage() {
  return <RacePageContent />;
}
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRace, getRacePitStops, type RaceSession } from "@/server/services/races";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

interface RacePitStopsPageProps {
  params: Promise<{ id: string }>;
}

async function getRaceData(id: string): Promise<RaceSession | null> {
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  if (!meetingKeyStr || !sessionKeyStr) return null;

  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  if (isNaN(meetingKey) || isNaN(sessionKey)) return null;

  return getRace(meetingKey, sessionKey, { retries: 0 });
}

export async function generateMetadata({ params }: RacePitStopsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    return { title: "Pit Stops Not Found - Formula 1" };
  }

  return {
    title: `${race.name} ${race.year} - Pit Stops | Formula 1`,
    description: `Pit stop analysis for the ${race.year} ${race.name}. Stop times, lap numbers, and strategy details.`,
  };
}

export default async function RacePitStopsPage({ params }: RacePitStopsPageProps) {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    notFound();
  }

  const pitStops = await getRacePitStops(race.sessionKey);

  // Group by driver
  const stopsByDriver = new Map<number, typeof pitStops>();
  for (const stop of pitStops) {
    const existing = stopsByDriver.get(stop.driver_number) || [];
    existing.push(stop);
    stopsByDriver.set(stop.driver_number, existing);
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Section paddingY="xl" background="gradient">
          <Container size="2xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">
                  {race.year} {race.name}
                </p>
                <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-4">
                  Pit Stops
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Detailed pit stop analysis for every driver. Stop times, lap numbers, and strategy.
                </p>
              </div>
              <a
                href={`/races/${race.meetingKey}-${race.sessionKey}`}
                className="px-6 py-3 bg-background border border-border/50 rounded-xl font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
              >
                ← Back to Race
              </a>
            </div>
          </Container>
        </Section>

        <Section paddingY="xl" background="default">
          <Container size="2xl">
            {pitStops.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Pit stop data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(stopsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, stops]) => (
                    <div key={driverNumber} className="bg-surface rounded-2xl border border-border/50 p-6">
                      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                        <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                          <span className="font-heading font-bold text-accent text-xl">{driverNumber}</span>
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-foreground">Driver #{driverNumber}</h3>
                          <p className="text-sm text-muted-foreground">{stops.length} pit stop{stops.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border/50">
                              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lap</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                              <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wired">Duration</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/30">
                            {stops.map((stop, index) => (
                              <tr key={index} className="hover:bg-background/50 transition-colors">
                                <td className="px-4 py-3 font-mono text-muted-foreground">{stop.lap_number}</td>
                                <td className="px-4 py-3 text-center font-mono text-foreground">
                                  {new Date(stop.date).toLocaleTimeString("en-US", { hour12: false, minute: "2-digit", second: "2-digit", hour: "2-digit" })}
                                </td>
                                <td className="px-4 py-3 text-center font-mono font-semibold text-accent">
                                  {(stop.pit_duration / 1000).toFixed(3)}s
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
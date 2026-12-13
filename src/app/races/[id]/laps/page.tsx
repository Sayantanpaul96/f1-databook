import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRace, getRaceLaps, type RaceSession } from "@/server/services/races";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

interface RaceLapsPageProps {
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

export async function generateMetadata({ params }: RaceLapsPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    return { title: "Lap Times Not Found - Formula 1" };
  }

  return {
    title: `${race.name} ${race.year} - Lap Times | Formula 1`,
    description: `Lap-by-lap times for the ${race.year} ${race.name}. Sector times and lap analysis.`,
  };
}

export default async function RaceLapsPage({ params }: RaceLapsPageProps) {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    notFound();
  }

  const laps = await getRaceLaps(race.sessionKey);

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
                  Lap Times
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Lap-by-lap analysis with sector times for every driver.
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
            {laps.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Lap time data not available for this race.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50 bg-surface/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lap</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">S1</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">S2</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">S3</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pit Out</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {laps.slice(0, 500).map((lap) => (
                      <tr key={`${lap.driver_number}-${lap.lap_number}`} className="hover:bg-surface/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">
                          {lap.driver_number}
                        </td>
                        <td className="px-4 py-3 font-mono text-muted-foreground">{lap.lap_number}</td>
                        <td className="px-4 py-3 text-center font-mono font-semibold text-foreground">
                          {lap.lap_duration ? formatLapTime(lap.lap_duration) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                          {lap.sector_1 ? formatSectorTime(lap.sector_1) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                          {lap.sector_2 ? formatSectorTime(lap.sector_2) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-muted-foreground">
                          {lap.sector_3 ? formatSectorTime(lap.sector_3) : "—"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {lap.is_pit_out_lap && (
                            <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-500">
                              Pit Out
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {laps.length > 500 && (
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Showing first 500 laps of {laps.length} total.
                  </p>
                )}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}

function formatLapTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(3);
  return `${minutes}:${seconds.padStart(6, "0")}`;
}

function formatSectorTime(ms: number): string {
  return (ms / 1000).toFixed(3);
}
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRace, getRaceStints, type RaceSession } from "@/server/services/races";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

interface RaceTyresPageProps {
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

export async function generateMetadata({ params }: RaceTyresPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    return { title: "Tyre Strategy Not Found - Formula 1" };
  }

  return {
    title: `${race.name} ${race.year} - Tyre Strategy | Formula 1`,
    description: `Tyre strategy analysis for the ${race.year} ${race.name}. Compound choices, stint lengths, and tyre usage.`,
  };
}

export default async function RaceTyresPage({ params }: RaceTyresPageProps) {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    notFound();
  }

  const stints = await getRaceStints(race.sessionKey);

  // Group by driver
  const stintsByDriver = new Map<number, typeof stints>();
  for (const stint of stints) {
    const existing = stintsByDriver.get(stint.driver_number) || [];
    existing.push(stint);
    stintsByDriver.set(stint.driver_number, existing);
  }

  // Sort stints by stint number for each driver
  for (const [, driverStints] of stintsByDriver) {
    driverStints.sort((a, b) => a.stint_number - b.stint_number);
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
                  Tyre Strategy
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Detailed tyre strategy for every driver. Compound choices, stint lengths, and pit windows.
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
            {stints.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Tyre strategy data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(stintsByDriver.entries())
                  .sort((a, b) => a[0] - b[0])
                  .map(([driverNumber, driverStints]) => {
                    const totalLaps = driverStints.reduce((sum, s) => sum + (s.lap_end - s.lap_start + 1), 0);
                    return (
                      <div key={driverNumber} className="bg-surface rounded-2xl border border-border/50 p-6">
                        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                          <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                            <span className="font-heading font-bold text-accent text-xl">{driverNumber}</span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-foreground">Driver #{driverNumber}</h3>
                            <p className="text-sm text-muted-foreground">
                              {driverStints.length} stint{driverStints.length !== 1 ? "s" : ""} • {totalLaps} laps
                            </p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          {driverStints.map((stint) => {
                            const laps = stint.lap_end - stint.lap_start + 1;
                            const compoundColor = getCompoundColor(stint.compound);
                            return (
                              <div key={stint.stint_number} className="flex items-center gap-4 p-4 bg-background rounded-xl">
                                <div className="flex-shrink-0 w-12 text-center">
                                  <span className="text-xs font-bold text-muted-foreground">Stint {stint.stint_number}</span>
                                </div>
                                <div className="flex-1 flex items-center gap-4">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                                      style={{ backgroundColor: compoundColor.bg, color: compoundColor.text }}
                                    >
                                      {stint.compound}
                                    </div>
                                    <div>
                                      <p className="font-medium text-foreground">{stint.compound} Compound</p>
                                      <p className="text-sm text-muted-foreground">Laps {stint.lap_start}–{stint.lap_end}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-6 ml-auto text-sm">
                                    <div className="text-center">
                                      <p className="font-mono font-bold text-foreground">{laps}</p>
                                      <p className="text-muted-foreground">Laps</p>
                                    </div>
                                    <div className="text-center">
                                      <p className="font-mono font-bold text-foreground">
                                        {stint.tyre_age_at_start}
                                      </p>
                                      <p className="text-muted-foreground">Start Age</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}

function getCompoundColor(compound: string): { bg: string; text: string } {
  const colors: Record<string, { bg: string; text: string }> = {
    SOFT: { bg: "#FF3333", text: "#FFFFFF" },
    MEDIUM: { bg: "#FFD700", text: "#000000" },
    HARD: { bg: "#FFFFFF", text: "#000000" },
    INTERMEDIATE: { bg: "#00B050", text: "#FFFFFF" },
    WET: { bg: "#0070C0", text: "#FFFFFF" },
  };
  return colors[compound.toUpperCase()] || { bg: "#666666", text: "#FFFFFF" };
}
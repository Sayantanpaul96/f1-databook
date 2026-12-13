import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRace, getRaceControl, type RaceSession } from "@/server/services/races";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

interface RaceControlPageProps {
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

export async function generateMetadata({ params }: RaceControlPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    return { title: "Race Control Not Found - Formula 1" };
  }

  return {
    title: `${race.name} ${race.year} - Race Control | Formula 1`,
    description: `Race control messages for the ${race.year} ${race.name}. Safety cars, flags, penalties, and track conditions.`,
  };
}

export default async function RaceControlPage({ params }: RaceControlPageProps) {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    notFound();
  }

  const raceControl = await getRaceControl(race.sessionKey);

  // Group by category
  const messagesByCategory = new Map<string, typeof raceControl>();
  for (const msg of raceControl) {
    const category = msg.category || "Other";
    const existing = messagesByCategory.get(category) || [];
    existing.push(msg);
    messagesByCategory.set(category, existing);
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
                  Race Control
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  All race control messages including safety cars, flags, penalties, and track conditions.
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
            {raceControl.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>Race control data not available for this race.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {Array.from(messagesByCategory.entries())
                  .sort((a, b) => a[0].localeCompare(b[0]))
                  .map(([category, messages]) => (
                    <div key={category} className="bg-surface rounded-2xl border border-border/50 overflow-hidden">
                      <div className="px-6 py-4 bg-accent/10 border-b border-border/30">
                        <h3 className="text-lg font-bold text-accent capitalize">{category.toLowerCase()}</h3>
                        <p className="text-sm text-muted-foreground">{messages.length} message{messages.length !== 1 ? "s" : ""}</p>
                      </div>
                      <div className="divide-y divide-border/30">
                        {messages.map((msg, index) => (
                          <div key={index} className="px-6 py-4 hover:bg-background/50 transition-colors">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-4">
                                <time className="font-mono text-sm text-muted-foreground whitespace-nowrap">
                                  {new Date(msg.date).toLocaleTimeString("en-US", {
                                    hour12: false,
                                    minute: "2-digit",
                                    second: "2-digit",
                                    hour: "2-digit"
                                  })}
                                </time>
                                {msg.flag && (
                                  <span className="px-2 py-1 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-500">
                                    {msg.flag}
                                  </span>
                                )}
                                {msg.scope && (
                                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-500/20 text-blue-500">
                                    {msg.scope}
                                  </span>
                                )}
                                {msg.driver_number && (
                                  <span className="px-2 py-1 text-xs font-mono font-bold rounded-full bg-accent/20 text-accent">
                                    #{msg.driver_number}
                                  </span>
                                )}
                              </div>
                              <p className="text-foreground whitespace-pre-wrap break-words sm:max-w-2xl">
                                {msg.message}
                              </p>
                            </div>
                          </div>
                        ))}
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
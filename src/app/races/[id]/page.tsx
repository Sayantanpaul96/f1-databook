import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRaceCalendar, getRace, type RaceSession } from "@/server/services/races";
import { RaceHero } from "./_components/RaceHero";
import { RaceResultsTable } from "./_components/RaceResultsTable";
import { RaceInfo } from "./_components/RaceInfo";
import { RaceWeather } from "./_components/RaceWeather";
import { RaceFastestLaps } from "./_components/RaceFastestLaps";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;

interface RacePageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const calendar = await getRaceCalendar(2024);
    const completedRaces = calendar.filter(e => e.hasOccurred && e.sessionType === "Race");
    return completedRaces.map(event => ({
      id: `${event.meetingKey}-${event.sessionKey}`,
    }));
  } catch {
    return [];
  }
}

async function getRaceData(id: string): Promise<RaceSession | null> {
  const [meetingKeyStr, sessionKeyStr] = id.split("-");
  if (!meetingKeyStr || !sessionKeyStr) return null;

  const meetingKey = parseInt(meetingKeyStr, 10);
  const sessionKey = parseInt(sessionKeyStr, 10);

  if (isNaN(meetingKey) || isNaN(sessionKey)) return null;

  // Use retries: 0 for static generation to avoid timeouts
  return getRace(meetingKey, sessionKey, { retries: 0 });
}

export async function generateMetadata({ params }: RacePageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    return { title: "Race Not Found - Formula 1" };
  }

  return {
    title: `${race.name} ${race.year} - Race Result | Formula 1`,
    description: `Complete race result for the ${race.year} ${race.name}. Finishing positions, fastest laps, pit stops, tyre strategies, weather, and more.`,
  };
}

export default async function RacePage({ params }: RacePageProps) {
  const resolvedParams = await params;
  const race = await getRaceData(resolvedParams.id);

  if (!race) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <RaceHero race={race} />

        <Section paddingY="xl" background="default">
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

        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <div className="text-center">
              <h2 className="text-display-sm font-heading font-bold text-foreground mb-4">
                More Race Details
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Explore detailed pit stop analysis, lap-by-lap timing, track conditions, and race control messages.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href={`/races/${race.meetingKey}-${race.sessionKey}/laps`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Lap Times
                </a>
                <a
                  href={`/races/${race.meetingKey}-${race.sessionKey}/pit-stops`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Pit Stops
                </a>
                <a
                  href={`/races/${race.meetingKey}-${race.sessionKey}/tyres`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Tyre Strategy
                </a>
                <a
                  href={`/races/${race.meetingKey}-${race.sessionKey}/race-control`}
                  className="px-6 py-3 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  Race Control
                </a>
              </div>
            </div>
          </Container>
        </Section>
      </main>

      <Footer />
    </div>
  );
}
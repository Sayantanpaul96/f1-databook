import { Metadata } from "next";
import { getRaceCalendar } from "@/server/services/races";
import { RaceCard } from "./_components/RaceCard";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Race Results - Formula 1",
  description: "Complete Formula 1 race results. View finishing positions, fastest laps, pit stops, and tyre strategies for every Grand Prix.",
};

export const revalidate = 3600;

const CURRENT_SEASON = 2024;

async function getRacesData() {
  const calendar = await getRaceCalendar(CURRENT_SEASON);
  const completedRaces = calendar.filter(e => e.hasOccurred && e.sessionType === "Race");
  return { completedRaces };
}

export default async function RacesPage() {
  const { completedRaces } = await getRacesData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Races Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="xl">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                Race Results
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Complete results from every {CURRENT_SEASON} Formula 1 Grand Prix.
                Finishing orders, fastest laps, pit strategies, and more.
              </p>
            </div>
          </Container>
        </Section>

        {/* Races List */}
        <Section paddingY="xl" background="default">
          <Container size="2xl">
            {completedRaces.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>No completed races yet for the {CURRENT_SEASON} season.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {completedRaces.map((event, index) => (
                  <RaceCard key={`${event.meetingKey}-${event.sessionKey}`} event={event} index={index} />
                ))}
              </div>
            )}
          </Container>
        </Section>

        {/* Past Seasons */}
        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <h2 className="text-display-sm font-heading font-bold text-foreground mb-8 text-center">
              Historical Race Results
            </h2>
            <div className="flex flex-wrap justify-center gap-2">
              {[2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010].map((year) => (
                <a
                  key={year}
                  href={`/races/season/${year}`}
                  className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                >
                  {year}
                </a>
              ))}
            </div>
          </Container>
        </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
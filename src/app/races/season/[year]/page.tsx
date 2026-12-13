import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRaceCalendar } from "@/server/services/races";
import { RaceCard } from "../../_components/RaceCard";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;

interface RaceSeasonPageProps {
  params: Promise<{ year: string }>;
}

export async function generateStaticParams() {
  return [
    { year: "2024" },
    { year: "2023" },
    { year: "2022" },
    { year: "2021" },
    { year: "2020" },
    { year: "2019" },
    { year: "2018" },
    { year: "2017" },
    { year: "2016" },
    { year: "2015" },
    { year: "2014" },
    { year: "2013" },
    { year: "2012" },
    { year: "2011" },
    { year: "2010" },
  ];
}

async function getRacesData(year: number) {
  const calendar = await getRaceCalendar(year);
  const completedRaces = calendar.filter(e => e.hasOccurred && e.sessionType === "Race");
  return { completedRaces };
}

export async function generateMetadata({ params }: RaceSeasonPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    return { title: "Race Results Not Found - Formula 1" };
  }

  return {
    title: `${year} Formula 1 Race Results | Formula 1`,
    description: `Complete race results from the ${year} Formula 1 season. Finishing positions, fastest laps, pit strategies for every Grand Prix.`,
  };
}

export default async function RaceSeasonPage({ params }: RaceSeasonPageProps) {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    notFound();
  }

  const { completedRaces } = await getRacesData(year);

  const pastSeasons = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010]
    .filter(y => y !== year);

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
                {year} Race Results
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Complete results from every {year} Formula 1 Grand Prix.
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
                <p>No completed races yet for the {year} season.</p>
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

        {/* Other Seasons */}
        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <div className="text-center">
              <h2 className="text-display-sm font-heading font-bold text-foreground mb-4">
                Other Seasons
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Explore Formula 1 race results from other seasons.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {pastSeasons.map((y) => (
                  <a
                    key={y}
                    href={`/races/season/${y}`}
                    className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                  >
                    {y}
                  </a>
                ))}
              </div>
            </div>
          </Container>
        </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
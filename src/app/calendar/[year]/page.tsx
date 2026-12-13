import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRaceCalendar } from "@/server/services/races";
import { CalendarCard } from "../_components/CalendarCard";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const revalidate = 3600;

interface CalendarSeasonPageProps {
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

async function getCalendarData(year: number) {
  const calendar = await getRaceCalendar(year);
  return { calendar };
}

export async function generateMetadata({ params }: CalendarSeasonPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    return { title: "Calendar Not Found - Formula 1" };
  }

  return {
    title: `${year} Formula 1 Calendar | Formula 1`,
    description: `Complete ${year} Formula 1 World Championship calendar. View all Grand Prix dates, circuits, and results.`,
  };
}

export default async function CalendarSeasonPage({ params }: CalendarSeasonPageProps) {
  const resolvedParams = await params;
  const year = parseInt(resolvedParams.year, 10);

  if (isNaN(year)) {
    notFound();
  }

  const { calendar } = await getCalendarData(year);

  const pastSeasons = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010]
    .filter(y => y !== year);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Calendar Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="xl">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                {year} Formula 1 Calendar
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                The complete {year} Formula 1 World Championship calendar.
                Track every Grand Prix from lights out to chequered flag.
              </p>
            </div>
          </Container>
        </Section>

        {/* Calendar List */}
        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <div className="space-y-4">
              {calendar.map((event, index) => (
                <CalendarCard key={`${event.meetingKey}-${event.sessionKey}`} event={event} index={index} />
              ))}
            </div>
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
                Explore Formula 1 calendars from other seasons.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {pastSeasons.map((y) => (
                  <a
                    key={y}
                    href={`/calendar/${y}`}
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
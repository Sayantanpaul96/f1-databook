import { Metadata } from "next";
import { getRaceCalendar } from "@/server/services/races";
import { CalendarCard } from "./_components/CalendarCard";
import { Container, Section } from "@/components/ui/Container";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Calendar - Formula 1",
  description: "View the complete Formula 1 race calendar. Upcoming and past races with dates, circuits, and results.",
};

export const revalidate = 3600;

const CURRENT_SEASON = 2024;

async function getCalendarData() {
  const calendar = await getRaceCalendar(CURRENT_SEASON);
  return { calendar };
}

export default async function CalendarPage() {
  const { calendar } = await getCalendarData();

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
                Formula 1 Calendar
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                The complete {CURRENT_SEASON} Formula 1 World Championship calendar.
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

        {/* Past Seasons Link */}
        <Section paddingY="xl" background="surface">
          <Container size="xl">
            <div className="text-center">
              <h2 className="text-display-sm font-heading font-bold text-foreground mb-4">
                Historical Calendars
              </h2>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Explore Formula 1 calendars from past seasons.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {[2023, 2022, 2021, 2020, 2019, 2018].map((year) => (
                  <a
                    key={year}
                    href={`/calendar/${year}`}
                    className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-foreground hover:border-accent/50 hover:bg-accent/10 transition-all"
                  >
                    {year}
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
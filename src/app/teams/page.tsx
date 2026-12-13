import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container, Section } from "@/components/ui/Container";
import { getAllTeams } from "@/server/services/teams";
import { TeamCard } from "./_components/TeamCard";

export const revalidate = 3600;

const CURRENT_SEASON = 2024;

async function getTeamsData() {
  const teams = await getAllTeams(CURRENT_SEASON);
  return { teams };
}

export default async function TeamsPage() {
  const { teams } = await getTeamsData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Teams Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="xl">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                Formula 1 Teams
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Explore every constructor on the grid. From historic champions to new challengers —
                discover team histories, driver lineups, car galleries, and season-by-season timelines.
              </p>
            </div>
          </Container>
        </Section>

        {/* Teams Grid */}
        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teams.map((team) => (
                <TeamCard key={team.id} team={team} />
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
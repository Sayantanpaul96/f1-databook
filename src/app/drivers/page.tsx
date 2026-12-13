import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container, Section } from "@/components/ui/Container";
import { getAllDrivers } from "@/server/services/drivers";
import { DriverCard } from "./_components/DriverCard";

export const revalidate = 3600;

const CURRENT_SEASON = 2024;

async function getDriversData() {
  const drivers = await getAllDrivers(CURRENT_SEASON);
  return { drivers };
}

export default async function DriversPage() {
  const { drivers } = await getDriversData();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Drivers Hero */}
          <Section paddingY="xl" background="gradient">
            <Container size="xl">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-display-md font-heading font-black tracking-tight text-foreground mb-6">
                Formula 1 Drivers
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Explore every driver on the grid. From world champions to rookies —
                discover driver profiles, career statistics, team histories, and head-to-head comparisons.
              </p>
            </div>
          </Container>
        </Section>

        {/* Drivers Grid */}
        <Section paddingY="xl" background="default">
          <Container size="2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {drivers.map((driver) => (
                <DriverCard key={driver.id} driver={driver} />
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
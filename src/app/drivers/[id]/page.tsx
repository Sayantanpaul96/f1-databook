import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container, Section } from "@/components/ui/Container";
import { notFound } from "next/navigation";
import { getDriver, getDriverSeasonStats, getDriverCareer } from "@/server/services/drivers";
import { DriverHero } from "./_components/DriverHero";
import { DriverStats } from "./_components/DriverStats";
import { DriverTeamHistory } from "./_components/DriverTeamHistory";
import { DriverSeasonResults } from "./_components/DriverSeasonResults";

interface DriverPageProps {
  params: Promise<{ id: string }>;
}

// Use dynamic rendering with ISR instead of static generation at build time
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

async function getDriverPageData(driverId: string) {
  const [driver, seasonStats, career] = await Promise.all([
    getDriver(driverId),
    getDriverSeasonStats(driverId, 2024),
    getDriverCareer(driverId, 2024),
  ]);

  return { driver, seasonStats, career };
}

export default async function DriverPage({ params }: DriverPageProps) {
  const { id } = await params;
  const { driver, seasonStats, career } = await getDriverPageData(id);

  if (!driver) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <DriverHero driver={driver} />
        <DriverStats driver={driver} seasonStats={seasonStats} career={career} />
        <DriverTeamHistory driver={driver} career={career} />
        <DriverSeasonResults driver={driver} seasonStats={seasonStats} career={career} />
      </main>

      <Footer />
    </div>
  );
}
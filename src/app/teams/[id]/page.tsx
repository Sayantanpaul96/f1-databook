import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container, Section } from "@/components/ui/Container";
import { notFound } from "next/navigation";
import { getTeam, getTeamSeasonStats, getTeamHistory } from "@/server/services/teams";
import { TeamHero } from "./_components/TeamHero";
import { TeamStats } from "./_components/TeamStats";
import { TeamDriverLineup } from "./_components/TeamDriverLineup";
import { TeamCarGallery } from "./_components/TeamCarGallery";
import { TeamSeasonTimeline } from "./_components/TeamSeasonTimeline";

interface TeamPageProps {
  params: Promise<{ id: string }>;
}

// Use dynamic rendering with ISR instead of static generation at build time
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

async function getTeamPageData(teamId: string) {
  const [team, seasonStats, history] = await Promise.all([
    getTeam(teamId),
    getTeamSeasonStats(teamId, 2024),
    getTeamHistory(teamId, 2024),
  ]);

  return { team, seasonStats, history };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;
  const { team, seasonStats, history } = await getTeamPageData(id);

  if (!team) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <TeamHero team={team} />
        <TeamStats team={team} seasonStats={seasonStats} />
        <TeamDriverLineup team={team} />
        <TeamCarGallery team={team} />
        <TeamSeasonTimeline team={team} history={history} />
      </main>

      <Footer />
    </div>
  );
}
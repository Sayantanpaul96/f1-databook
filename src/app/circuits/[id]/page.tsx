import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCircuit, getAllCircuits, getCircuitHistory, getCircuitWinners } from "@/server/services/circuits";
import { CircuitHero } from "./_components/CircuitHero";
import { CircuitStats } from "./_components/CircuitStats";
import { CircuitLayout } from "./_components/CircuitLayout";
import { CircuitWinners } from "./_components/CircuitWinners";
import { CircuitHistory } from "./_components/CircuitHistory";
import { Container, Section } from "@/components/ui/Container";

interface CircuitPageProps {
  params: Promise<{ id: string }>;
}

// Use dynamic rendering with ISR instead of static generation at build time
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

export async function generateMetadata({ params }: CircuitPageProps): Promise<Metadata> {
  const { id } = await params;
  const circuit = await getCircuit(id);

  if (!circuit) {
    return { title: "Circuit Not Found" };
  }

  return {
    title: `${circuit.name} - Formula 1 Circuit`,
    description: `${circuit.fullName} - ${circuit.description.substring(0, 160)}...`,
    openGraph: {
      title: `${circuit.name} - Formula 1 Circuit`,
      description: circuit.description,
      images: circuit.imageUrl ? [circuit.imageUrl] : [],
    },
  };
}

export default async function CircuitPage({ params }: CircuitPageProps) {
  const { id } = await params;
  const circuit = await getCircuit(id);

  if (!circuit) {
    notFound();
  }

  const [history, winners] = await Promise.all([
    getCircuitHistory(id),
    getCircuitWinners(id),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <CircuitHero circuit={circuit} />

      <Section className="py-20">
        <Container size="2xl">
          <CircuitStats circuit={circuit} />
        </Container>
      </Section>

      <Section background="surface" className="py-20">
        <Container size="2xl">
          <CircuitLayout circuit={circuit} />
        </Container>
      </Section>

      <Section className="py-20">
        <Container size="2xl">
          <CircuitWinners circuit={circuit} winners={winners} />
        </Container>
      </Section>

      <Section background="surface" className="py-20">
        <Container size="2xl">
          <CircuitHistory circuit={circuit} history={history} />
        </Container>
      </Section>
    </div>
  );
}
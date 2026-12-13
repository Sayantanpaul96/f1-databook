import { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getAllCircuits } from "@/server/services/circuits";
import { CircuitCard } from "./_components/CircuitCard";
import { Container, Section } from "@/components/ui/Container";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Circuits - Formula 1",
  description: "Explore every Formula 1 circuit past and present. From Monaco to Monza, Spa to Suzuka - discover track layouts, history, lap records, and race winners.",
};

export default async function CircuitsPage() {
  const circuits = await getAllCircuits();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="flex-1 pt-16">
        <Container size="2xl">
          {/* Hero Section */}
          <Section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-surface/50 to-transparent" />
        <Container size="2xl">
          <div className="text-center py-20 md:py-32">
            <h1 className="text-display-lg md:text-display-xl font-heading font-black tracking-tight text-foreground mb-6">
              Circuits
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              From the streets of Monaco to the high-speed straights of Monza.
              Explore every circuit that has hosted a Formula 1 World Championship Grand Prix.
            </p>
            <div className="mt-10 flex items-center justify-center gap-8 text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-foreground">{circuits.length}</span>
                <span className="text-sm uppercase tracking-wider">Circuits</span>
              </div>
              <div className="w-px h-8 bg-border/50" />
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {circuits.reduce((acc, c) => acc + c.totalRaces, 0)}
                </span>
                <span className="text-sm uppercase tracking-wider">Total Races</span>
              </div>
              <div className="w-px h-8 bg-border/50" />
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-foreground">
                  {new Set(circuits.map(c => c.countryCode)).size}
                </span>
                <span className="text-sm uppercase tracking-wider">Countries</span>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Filters */}
      <Section background="surface" className="border-y border-border/50">
        <Container size="2xl">
          <div className="flex flex-col md:flex-row gap-4 py-6">
            <div className="flex-1 max-w-xs">
              <label htmlFor="search" className="sr-only">Search circuits</label>
              <input
                type="search"
                id="search"
                placeholder="Search circuits..."
                className="w-full px-4 py-3 bg-background border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", "Permanent", "Street", "Road"].map((type) => (
                <button
                  key={type}
                  className="px-4 py-2 bg-background border border-border/50 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:border-accent/50 transition-all"
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* Circuits Grid */}
      <Section className="py-20">
        <Container size="2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" id="circuits-grid">
            {circuits.map((circuit) => (
              <CircuitCard key={circuit.id} circuit={circuit} />
            ))}
          </div>

          {circuits.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <p>No circuits found matching your criteria.</p>
            </div>
          )}
        </Container>
      </Section>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
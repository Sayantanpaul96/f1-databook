"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import Image from "next/image";
import { GlassCard, GlassLink, GlassSessionTypeBadge } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { Flag } from "@/components/ui/Flag";
import { ChevronRight, MapPin, Clock, Zap, Trophy, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface Session {
  name: string;
  date: string;
  time: string;
  type: "practice" | "qualifying" | "sprint" | "race";
}

interface NextRaceData {
  id: string;
  name: string;
  circuit: {
    name: string;
    location: string;
    countryCode: string;
    characteristics: { length: number; turns: number };
    image?: string;
  };
  date: string;
  time: string;
  sessions: Session[];
}

interface HomeNextRaceProps {
  race: NextRaceData | null;
}

const sessionTypeConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; variant: "practice" | "qualifying" | "sprint" | "race" }> = {
  practice: { icon: Play, label: "Practice", variant: "practice" },
  qualifying: { icon: Zap, label: "Qualifying", variant: "qualifying" },
  sprint: { icon: Zap, label: "Sprint", variant: "sprint" },
  race: { icon: Trophy, label: "Race", variant: "race" },
};

function formatCountdown(targetDate: Date): { days: string; hours: string; minutes: string; seconds: string } {
  const now = new Date().getTime();
  const distance = targetDate.getTime() - now;

  if (distance <= 0) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00" };
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export function HomeNextRace({ race }: HomeNextRaceProps) {
  const nextRaceRef = useRef<HTMLDivElement>(null);
  const [countdown, setCountdown] = useState(() => {
    if (!race) return { days: "00", hours: "00", minutes: "00", seconds: "00" };
    const raceDateTime = new Date(`${race.date}T${race.time}`);
    return formatCountdown(raceDateTime);
  });

  useEffect(() => {
    if (!race) return;

    const raceDateTime = new Date(`${race.date}T${race.time}`);

    const interval = setInterval(() => {
      setCountdown(formatCountdown(raceDateTime));
    }, 1000);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: nextRaceRef.current,
        start: "top 75%",
        onEnter: () => {
          gsap.fromTo(".countdown-item", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1, ease: "back.out(1.5)" });
          gsap.fromTo(".session-pill", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "expo.out" });
          gsap.fromTo(".circuit-info", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, ease: "expo.out" });
        },
        once: true,
      });
    });

    return () => {
      clearInterval(interval);
      ctx.revert();
    };
  }, [race]);

  if (!race) {
    return (
      <Container size="2xl" ref={nextRaceRef}>
        <GlassCard className="text-center py-16" padding="none">
          <p className="text-body text-secondary">No upcoming race data available</p>
        </GlassCard>
      </Container>
    );
  }

  return (
    <Container size="2xl" ref={nextRaceRef}>
      <div className="flex items-end justify-between mb-8">
        <div>
          <SplitText text="NEXT RACE WEEKEND" as="h2" className="font-display-bold text-display-md text-primary mb-2" split="words" stagger={0.08} />
          <p className="text-body text-secondary">Countdown to lights out</p>
        </div>
        <GlassLink variant="ghost" size="md" href="/calendar" className="flex items-center gap-2">
          Full Calendar
          <ChevronRight className="h-4 w-4" />
        </GlassLink>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Countdown Card */}
        <GlassCard className="lg:col-span-1 flex flex-col" padding="lg" hover strong>
          <div className="text-center mb-8">
            <p className="text-label text-accent-primary mb-2">TIME TO LIGHTS OUT</p>
            <div className="flex items-center justify-center gap-4 font-mono-tabular">
              <div className="countdown-item relative flex flex-col items-center">
                <span className="font-display-bold text-display-lg text-primary tabular-nums">{countdown.days}</span>
                <span className="text-micro text-secondary uppercase tracking-wider mt-1">Days</span>
              </div>
              <span className="text-display-lg text-primary/30 font-display-bold self-end mb-2">:</span>
              <div className="countdown-item relative flex flex-col items-center">
                <span className="font-display-bold text-display-lg text-primary tabular-nums">{countdown.hours}</span>
                <span className="text-micro text-secondary uppercase tracking-wider mt-1">Hours</span>
              </div>
              <span className="text-display-lg text-primary/30 font-display-bold self-end mb-2">:</span>
              <div className="countdown-item relative flex flex-col items-center">
                <span className="font-display-bold text-display-lg text-primary tabular-nums">{countdown.minutes}</span>
                <span className="text-micro text-secondary uppercase tracking-wider mt-1">Mins</span>
              </div>
              <span className="text-display-lg text-primary/30 font-display-bold self-end mb-2">:</span>
              <div className="countdown-item relative flex flex-col items-center">
                <span className="font-display-bold text-display-lg text-primary tabular-nums">{countdown.seconds}</span>
                <span className="text-micro text-secondary uppercase tracking-wider mt-1">Secs</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border-hairline pt-6">
            <div className="flex items-center gap-3 text-body-sm text-secondary mb-3">
              <Clock className="h-4 w-4" />
              <span className="font-mono-tabular">{race.time} UTC</span>
            </div>
            <div className="flex items-center gap-3 text-body-sm text-secondary">
              <MapPin className="h-4 w-4" />
              <span>{race.circuit.location}</span>
            </div>
          </div>
        </GlassCard>

        {/* Circuit Hero Card */}
        <GlassCard className="lg:col-span-2 relative overflow-hidden" padding="none" hover strong>
          <div className="relative aspect-[16/9] overflow-hidden">
            {race.circuit.image ? (
              <Image
                src={race.circuit.image}
                alt={race.circuit.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 66vw"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-obsidian-800 to-obsidian-900 flex items-center justify-center">
                <span className="font-display-bold text-6xl font-light text-primary/10">
                  {race.circuit.name.slice(0, 3).toUpperCase()}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 circuit-info">
              <div className="flex items-center gap-3 mb-2">
                <Flag
                  code={race.circuit.countryCode}
                  size="md"
                  variant="rectangle"
                  showLabel
                  className="glass"
                />
                <span className="text-label text-accent-primary">{race.name}</span>
              </div>
              <h3 className="font-display-bold text-display-sm text-primary">{race.circuit.name}</h3>
              <p className="text-body text-secondary mt-1">{race.circuit.location}</p>
            </div>
          </div>

          {/* Session Pills */}
          <div className="p-6 border-t border-border-hairline">
            <div className="flex flex-wrap gap-3">
              {race.sessions.map((session) => {
                const config = sessionTypeConfig[session.type] || sessionTypeConfig.practice;
                return (
                  <div
                    key={session.name}
                    className="session-pill"
                    style={{ opacity: 0, transform: "translateY(20px)" }}
                  >
                    <GlassLink
                      variant="outline"
                      size="sm"
                      href={`/races/${race.id}`}
                      className="flex items-center gap-2"
                    >
                      <GlassSessionTypeBadge type={session.type as "practice" | "qualifying" | "sprint" | "race"} size="sm" />
                      <span className="font-medium text-label">{config.label}</span>
                      <span className="font-mono-tabular text-body-sm opacity-70">
                        {new Date(`${session.date}T${session.time}`).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC
                      </span>
                    </GlassLink>
                  </div>
                );
              })}
            </div>
          </div>
        </GlassCard>
      </div>
    </Container>
  );
}
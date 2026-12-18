"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Flag } from "@/components/ui/Flag";
import { Card } from "@/components/ui/Card";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface CalendarEvent {
  round: number;
  meetingKey: number;
  sessionKey: number;
  name: string;
  officialName: string;
  circuit: string;
  country: string;
  countryCode: string;
  location: string;
  date: string;
  year: number;
  sessionType: string;
  isSprint: boolean;
  hasOccurred: boolean;
}

interface CalendarCardProps {
  event: CalendarEvent;
  index: number;
}

export function CalendarCard({ event, index }: CalendarCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from(card, {
          opacity: 0,
          y: 30,
          duration: 0.5,
          ease: "power3.out",
          delay: index * 0.05,
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            once: true,
          },
        });
      }
    }, card);

    return () => ctx.revert();
  }, [index]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC";
  };

  const isPast = event.hasOccurred;
  const isSprint = event.isSprint;

  return (
    <Card
      ref={cardRef}
      variant={isPast ? "default" : "elevated"}
      className="relative flex flex-col md:flex-row items-stretch md:items-center gap-6 p-4 md:p-6 transition-all duration-300 hover:shadow-xl"
    >
      {/* Round Number */}
      <div className="flex-shrink-0 w-16 md:w-20 text-center">
        <div className={`inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl font-heading font-black text-lg md:text-xl ${
          isPast ? "bg-accent/20 text-accent" : "bg-accent text-white shadow-lg"
        }`}>
          {event.round}
        </div>
        {isSprint && (
          <span className="mt-1 inline-block px-2 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-400 rounded-full">
            SPRINT
          </span>
        )}
      </div>

      {/* Race Info */}
      <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Flag code={event.countryCode} size="md" className="flex-shrink-0" />
          <div>
            <h3 className="font-heading font-bold text-foreground">{event.name}</h3>
            <p className="text-sm text-muted-foreground">{event.circuit}, {event.country}</p>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-1 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{formatTime(event.date)}</span>
          </div>
        </div>
      </div>

      {/* Action / Status */}
      <div className="flex-shrink-0 w-40 md:w-48">
        {isPast ? (
          <Link
            href={`/races/${event.meetingKey}-${event.sessionKey}`}
            className="w-full text-center px-4 py-2.5 bg-accent text-white font-medium rounded-xl hover:bg-accent/90 transition-all"
          >
            View Result
          </Link>
        ) : (
          <div className="w-full text-center px-4 py-2.5 bg-background border border-border/50 text-muted-foreground font-medium rounded-xl">
            Upcoming
          </div>
        )}
      </div>
    </Card>
  );
}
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

interface Circuit {
  id: string;
  name: string;
  fullName: string;
  country: string;
  countryCode: string;
  city: string;
  length: number;
  laps: number;
  corners: number;
  firstGP: number;
  lastGP: number;
  totalRaces: number;
  description: string;
  altitude: number;
  drsZones: number;
  coordinates: { lat: number; lng: number };
  lapRecord: { driver: string; team: string; time: string; year: number } | null;
  type: "permanent" | "street" | "road";
  imageUrl?: string;
}

interface CircuitCardProps {
  circuit: Circuit;
  index?: number;
}

export function CircuitCard({ circuit, index = 0 }: CircuitCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const ctx = gsap.context(() => {
      gsap.from(card, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          once: true,
        },
      });
    }, card);

    return () => ctx.revert();
  }, []);

  const getTypeBadge = (type: Circuit["type"]) => {
    switch (type) {
      case "street":
        return { label: "Street Circuit", color: "bg-amber-500/20 text-amber-400" };
      case "road":
        return { label: "Road Course", color: "bg-blue-500/20 text-blue-400" };
      default:
        return { label: "Permanent", color: "bg-green-500/20 text-green-400" };
    }
  };

  const typeBadge = getTypeBadge(circuit.type);

  return (
    <Card
      ref={cardRef}
      variant="elevated"
      className="group relative overflow-hidden h-full flex flex-col transition-all duration-300 hover:shadow-2xl hover:border-accent/30"
      style={{ "--card-accent": "#666" } as React.CSSProperties}
    >
      {/* Circuit Image */}
      <div className="relative aspect-video overflow-hidden">
        {circuit.imageUrl ? (
          <img
            src={circuit.imageUrl}
            alt={circuit.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface to-background/50 flex items-center justify-center">
            <span className="text-4xl font-black text-muted-foreground/30">
              {circuit.name.split(" ").map(w => w[0]).join("")}
            </span>
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${typeBadge.color}`}>
            {typeBadge.label}
          </span>
        </div>

        {/* Country Flag */}
        <div className="absolute top-3 right-3">
          <Flag code={circuit.countryCode} size="md" className="drop-shadow-lg" />
        </div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-3">
          <h3 className="text-lg font-heading font-bold text-foreground group-hover:text-accent transition-colors">
            {circuit.name}
          </h3>
          <p className="text-sm text-muted-foreground">{circuit.city}, {circuit.country}</p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-background/50 rounded-xl">
          <div className="text-center">
            <div className="text-lg font-bold text-foreground">{circuit.length.toFixed(3)}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">km</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-foreground">{circuit.corners}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Corners</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-foreground">{circuit.laps}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Laps</div>
          </div>
        </div>

        {/* History */}
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4 pt-3 border-t border-border/50">
          <span>First GP: <span className="text-foreground font-medium">{circuit.firstGP}</span></span>
          <span>Races: <span className="text-foreground font-medium">{circuit.totalRaces}</span></span>
        </div>

        {/* Lap Record */}
        {circuit.lapRecord && (
          <div className="mt-auto pt-3 border-t border-border/50">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground uppercase tracking-wider">Lap Record</span>
              <span className="text-foreground font-medium">{circuit.lapRecord.time}</span>
            </div>
            <div className="text-xs text-muted-foreground">
              {circuit.lapRecord.driver} · {circuit.lapRecord.team} · {circuit.lapRecord.year}
            </div>
          </div>
        )}

        {/* View Button */}
        <Link
          href={`/circuits/${circuit.id}`}
          className="mt-4 block w-full text-center px-4 py-2.5 bg-accent/10 border border-accent/30 text-accent font-medium rounded-xl hover:bg-accent/20 transition-all"
        >
          View Circuit
        </Link>
      </div>
    </Card>
  );
}
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "@/components/animations/SplitText";
import { Trophy, MapPin, Users, Calendar, Sparkles, Zap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function HomeEditorial() {
  const editorialRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: editorialRef.current,
        start: "top 80%",
        onEnter: () => gsap.fromTo(".editorial-card", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "expo.out" }),
        once: true,
      });
    });

    return () => ctx.revert();
  }, []);

  const articles = [
    { title: "The Title Fight", excerpt: "How Verstappen secured his fourth championship with races to spare.", icon: Trophy },
    { title: "Technical Revolution", excerpt: "The ground-effect regulations entering their third year of evolution.", icon: MapPin },
    { title: "Rising Stars", excerpt: "Bearman, Antonelli, and the next generation making their mark.", icon: Users },
    { title: "Calendar Expansion", excerpt: "Record-breaking 24-race schedule pushes teams to the limit.", icon: Calendar },
    { title: "Sprint Evolution", excerpt: "New sprint format adds Saturday spectacle to race weekends.", icon: Zap },
    { title: "Future Focus", excerpt: "2026 regulations preview: active aero, sustainable fuels, electric boost.", icon: Sparkles },
  ];

  return (
    <div ref={editorialRef}>
      <div className="text-center max-w-3xl mx-auto">
        <SplitText text="EDITORIAL" as="h2" className="font-display text-display-md text-primary mb-6" split="words" stagger={0.08} />
        <p className="text-body-lg text-secondary mb-10">
          The 2024 season delivered drama at every corner. From championship battles to the midfield fights
          that defined every race weekend, Formula 1 proved once again why it's the pinnacle of motorsport.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, index) => (
            <article
              key={article.title}
              className="editorial-card group text-left p-6 rounded-xl bg-surface border border-default hover:border-accent/50 transition-colors duration-300"
              style={{ opacity: 0, transform: "translateY(30px)" }}
            >
              <div className="w-12 h-12 rounded-lg bg-accent-subtle flex items-center justify-center mb-4 text-accent group-hover:bg-accent group-hover:text-inverse transition-colors duration-300">
                <article.icon className="h-6 w-6" />
              </div>
              <h3 className="font-display text-heading-md text-primary mb-2">{article.title}</h3>
              <p className="text-body text-secondary">{article.excerpt}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
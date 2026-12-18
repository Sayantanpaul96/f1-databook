"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { GlassLink } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function HomeHero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

      tl.to(heroRef.current, {
        clipPath: "inset(0 0% 0 0)",
        duration: 1.5,
        ease: "expo.out",
      })
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 60, rotateX: -15 },
          { opacity: 1, y: 0, rotateX: 0, duration: 1.2 },
          "-=0.8"
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1 },
          "-=0.6"
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(1.5)" },
          "-=0.4"
        );

      // Scroll indicator bounce
      gsap.to(scrollIndicatorRef.current, {
        y: 10,
        duration: 1.5,
        ease: "power2.inOut",
        repeat: -1,
        yoyo: true,
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative h-screen min-h-[700px] w-full overflow-hidden"
      aria-labelledby="hero-title"
      style={{
        clipPath: "inset(0 100% 0 0)",
        background: `
          radial-gradient(ellipse 80% 50% at 20% 0%, rgba(245, 34, 50, 0.15) 0%, transparent 60%),
          radial-gradient(ellipse 60% 40% at 80% 100%, rgba(245, 34, 50, 0.1) 0%, transparent 50%),
          var(--color-bg-main)
        `,
      }}
    >
      <div className="absolute inset-0 z-0">
        <div className="relative h-full w-full">
          <ImageReveal
            src="https://images.unsplash.com/photo-1614949194403-9602bdc14a3a?q=80&w=1471&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
            alt="Formula 1 car on track"
            variant="horizontal"
            duration={1.5}
            className="object-cover h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent" />
        </div>
      </div>

      <Container size="2xl" padding="md">
        <div className="relative z-10 flex h-full flex-col justify-center">
          <h1
            ref={titleRef}
            id="hero-title"
            className="font-display-bold text-display-xl text-primary leading-tight mt-6"
            style={{ opacity: 0, transform: "translateY(60px) rotateX(-15deg)" }}
          >
            FORMULA ONE
          </h1>
          <p
            ref={subtitleRef}
            className="mt-6 text-body-lg text-secondary max-w-2xl font-light"
            style={{ opacity: 0, transform: "translateY(40px)" }}
          >
            WHERE EVERY MILLISECOND MATTERS.
          </p>
          <div
            ref={ctaRef}
            className="mt-10 flex items-center gap-4"
            style={{ opacity: 0, transform: "translateY(30px) scale(0.95)" }}
          >
            <GlassLink
              variant="primary"
              size="xl"
              href="/teams"
              rightIcon={<ChevronRight className="h-5 w-5" aria-hidden="true" />}
              className="whitespace-nowrap"
            >
              Explore the Grid
            </GlassLink>
            <GlassLink variant="outline" size="lg" href="/calendar" className="whitespace-nowrap">
              2024 Calendar
            </GlassLink>
          </div>
        </div>

        <div
          ref={scrollIndicatorRef}
          className="absolute bottom-12 left-0 right-0 flex items-center justify-between px-6 z-10"
        >
          <div className="flex items-center gap-6 text-micro font-mono-tabular text-muted">
            <span>2024 FIA FORMULA ONE WORLD CHAMPIONSHIP</span>
            <span className="w-24 h-px bg-border-hairline" />
            <span>ROUND 1 OF 24</span>
          </div>
          <div className="flex items-center gap-3 text-body-sm text-secondary">
            <span className="hidden sm:inline">Scroll to explore</span>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
}
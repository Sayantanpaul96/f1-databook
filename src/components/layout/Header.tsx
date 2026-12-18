"use client";

import { forwardRef, useState, useEffect, type HTMLAttributes } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Menu, X, ChevronDown, Flag, Trophy, Users, MapPin, Calendar } from "lucide-react";

const navigation = [
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/drivers", label: "Drivers", icon: User },
  { href: "/circuits", label: "Circuits", icon: MapPin },
  { href: "/championship", label: "Championship", icon: Trophy },
  { href: "/calendar", label: "Calendar", icon: Calendar },
];

const seasonOptions = [
  { value: "2024", label: "2024 Season" },
  { value: "2023", label: "2023 Season" },
  { value: "2022", label: "2022 Season" },
  { value: "2021", label: "2021 Season" },
  { value: "2020", label: "2020 Season" },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSeasonOpen, setIsSeasonOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentSeason = searchParams.get("season") || "2024";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleSeasonChange = (season: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("season", season);
    router.push(`${pathname}?${params.toString()}`);
    setIsSeasonOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-fixed transition-all duration-base",
        isScrolled
          ? "bg-background/95 backdrop-blur-md border-b border-default shadow-lg"
          : "bg-background/80 backdrop-blur-md border-b border-default/50"
      )}
      role="banner"
    >
      <Container size="2xl" padding="md">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-heading-md text-primary hover:opacity-80 transition-opacity focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
            aria-label="F1 Databook Home"
          >
            <span className="text-accent">F1</span>
            <span className="hidden sm:inline">DATABOOK</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" role="navigation" aria-label="Main navigation">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-label font-medium rounded-md transition-all duration-fast",
                    isActive
                      ? "text-accent bg-accent-subtle"
                      : "text-secondary hover:text-primary hover:bg-surface-elevated"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <div className="relative" role="combobox" aria-label="Select season">
              <button
                type="button"
                className={cn(
                  "flex items-center gap-2 px-3 py-2 text-label font-medium text-secondary",
                  "hover:text-primary hover:bg-surface-elevated rounded-md transition-colors duration-fast",
                  "focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2"
                )}
                onClick={() => setIsSeasonOpen(!isSeasonOpen)}
                aria-expanded={isSeasonOpen}
                aria-haspopup="listbox"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>{currentSeason}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", isSeasonOpen && "rotate-180")} aria-hidden="true" />
              </button>

              {isSeasonOpen && (
                <ul
                  className="season-dropdown absolute right-0 mt-2 w-48 rounded-md bg-surface-elevated border border-default shadow-xl overflow-hidden"
                  role="listbox"
                  aria-label="Available seasons"
                >
                  {seasonOptions.map((season) => (
                    <li key={season.value} role="option" aria-selected={season.value === currentSeason}>
                      <button
                        type="button"
                        className={cn(
                          "w-full px-4 py-2 text-label font-medium text-left transition-colors duration-fast",
                          season.value === currentSeason
                            ? "text-accent bg-accent-subtle"
                            : "text-secondary hover:text-primary hover:bg-surface"
                        )}
                        onClick={() => handleSeasonChange(season.value)}
                      >
                        {season.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Button variant="ghost" size="sm" asChild>
              <Link href="/search" className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="hidden sm:inline">Search</span>
              </Link>
            </Button>
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-secondary hover:text-primary hover:bg-surface-elevated rounded-md transition-colors duration-fast"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div id="mobile-menu" className="mobile-menu md:hidden py-4 border-t border-default" role="navigation" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-body font-medium rounded-md transition-colors duration-fast",
                      isActive
                        ? "text-accent bg-accent-subtle"
                        : "text-secondary hover:text-primary hover:bg-surface-elevated"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-default flex flex-col gap-2">
              <div className="flex items-center gap-3 px-4 py-3 text-label font-medium text-secondary">
                <Calendar className="h-5 w-5" aria-hidden="true" />
                <span>Season: {currentSeason}</span>
                <ChevronDown className="ml-auto h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap gap-2 px-4">
                {seasonOptions.map((season) => (
                  <button
                    key={season.value}
                    onClick={() => handleSeasonChange(season.value)}
                    className={cn(
                      "px-3 py-2 text-sm font-medium rounded-xl transition-all",
                      season.value === currentSeason
                        ? "text-accent bg-accent-subtle border border-accent/50"
                        : "text-secondary bg-background border border-border/50 hover:text-foreground hover:border-accent/50"
                    )}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href="/search" className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search
                </Link>
              </Button>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

import { User } from "lucide-react";
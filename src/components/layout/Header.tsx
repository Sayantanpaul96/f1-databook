"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { GlassButton, GlassLink } from "@/components/ui/GlassButton";
import { Container } from "@/components/ui/Container";
import { Menu, X, ChevronDown, Users, MapPin, Trophy, Calendar, Search } from "lucide-react";

const navigation = [
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/drivers", label: "Drivers", icon: MapPin },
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
        "fixed top-0 left-0 right-0 z-[1000] transition-all duration-base",
        isScrolled
          ? "glass-strong shadow-lg"
          : "glass"
      )}
      role="banner"
      style={{ backdropFilter: "blur(20px) saturate(160%)" }}
    >
      <Container size="2xl" padding="md">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 font-display-bold text-heading-lg text-primary hover:opacity-80 transition-opacity focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
            aria-label="F1 Databook Home"
          >
            <span className="text-accent-primary">F1</span>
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
                    "relative flex items-center gap-2 px-4 py-2 text-label font-medium rounded-lg transition-all duration-fast",
                    "focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2",
                    isActive
                      ? "text-accent-primary before:absolute before:bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-6 before:h-0.5 before:bg-accent-primary before:rounded-full"
                      : "text-secondary hover:text-primary hover:bg-white/5"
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
                  "hover:text-primary hover:bg-white/5 rounded-lg transition-colors duration-fast",
                  "focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2"
                )}
                onClick={() => setIsSeasonOpen(!isSeasonOpen)}
                aria-expanded={isSeasonOpen}
                aria-haspopup="listbox"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">{currentSeason}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-fast", isSeasonOpen && "rotate-180")} aria-hidden="true" />
              </button>

              {isSeasonOpen && (
                <ul
                  className="glass absolute right-0 mt-2 w-48 rounded-lg p-1 shadow-xl overflow-hidden animate-slide-down"
                  role="listbox"
                  aria-label="Available seasons"
                  style={{ backdropFilter: "blur(20px) saturate(160%)" }}
                >
                  {seasonOptions.map((season) => (
                    <li key={season.value} role="option" aria-selected={season.value === currentSeason}>
                      <button
                        type="button"
                        className={cn(
                          "w-full px-4 py-2 text-label font-medium text-left rounded-md transition-colors duration-fast",
                          season.value === currentSeason
                            ? "text-accent-primary bg-accent-subtle"
                            : "text-secondary hover:text-primary hover:bg-white/5"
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

            <GlassLink
              variant="ghost"
              size="sm"
              href="/search"
              leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              className="whitespace-nowrap"
            >
              <span className="hidden sm:inline-flex">Search</span>
            </GlassLink>
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-secondary hover:text-primary hover:bg-white/5 rounded-lg transition-colors duration-fast"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div id="mobile-menu" className="mobile-menu md:hidden py-4 border-t border-hairline animate-slide-down" role="navigation" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-body font-medium rounded-lg transition-colors duration-fast",
                      isActive
                        ? "text-accent-primary bg-accent-subtle"
                        : "text-secondary hover:text-primary hover:bg-white/5"
                    )}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-hairline flex flex-col gap-2">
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
                        ? "text-accent-primary bg-accent-subtle border border-accent-primary/30"
                        : "text-secondary bg-white/5 border border-hairline hover:text-primary hover:border-accent-primary/30"
                    )}
                  >
                    {season.label}
                  </button>
                ))}
              </div>
              <GlassLink variant="outline" size="sm" href="/search" className="w-full flex items-center justify-center gap-2">
                <Search className="h-4 w-4" aria-hidden="true" />
                Search
              </GlassLink>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}
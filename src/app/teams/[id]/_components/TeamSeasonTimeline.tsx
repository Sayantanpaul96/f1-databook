"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassBadge } from "@/components/ui";
import { Flag } from "@/components/ui/Flag";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  country: string;
  colour: string;
  secondaryColour?: string;
  logoUrl?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  chassis: string;
  powerUnit: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

interface TeamSeasonStats {
  teamId: string;
  season: number;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  dnfs: number;
  drivers: Array<{
    number: number;
    name: string;
    points: number;
    position: number;
  }>;
}

const TEAM_SEASON_HISTORY: Record<string, Array<{
  year: number;
  position: number;
  points: number;
  wins: number;
  podiums: number;
  poles: number;
  drivers: Array<{ name: string; number: number; points: number; position: number; nationality: string }>;
  carName: string;
  notable: string;
}>> = {
  "mercedes": [
    { year: 2024, position: 4, points: 468, wins: 4, podiums: 12, poles: 1, carName: "W15", notable: "Return to winning ways with Russell & Hamilton", drivers: [{ name: "Lewis Hamilton", number: 44, points: 223, position: 6, nationality: "GBR" }, { name: "George Russell", number: 63, points: 245, position: 5, nationality: "GBR" }] },
    { year: 2023, position: 2, points: 409, wins: 0, podiums: 2, poles: 1, carName: "W14", notable: "Zero sidepod concept struggles", drivers: [{ name: "Lewis Hamilton", number: 44, points: 234, position: 3, nationality: "GBR" }, { name: "George Russell", number: 63, points: 175, position: 8, nationality: "GBR" }] },
    { year: 2022, position: 3, points: 515, wins: 1, podiums: 5, poles: 0, carName: "W13", notable: "Porpoising plagued first ground-effect car", drivers: [{ name: "Lewis Hamilton", number: 44, points: 240, position: 6, nationality: "GBR" }, { name: "George Russell", number: 63, points: 275, position: 4, nationality: "GBR" }] },
    { year: 2021, position: 2, points: 613.5, wins: 9, podiums: 28, poles: 9, carName: "W12", notable: "Epic title battle, lost on last lap", drivers: [{ name: "Lewis Hamilton", number: 44, points: 387.5, position: 2, nationality: "GBR" }, { name: "Valtteri Bottas", number: 77, points: 226, position: 3, nationality: "FIN" }] },
    { year: 2020, position: 1, points: 573, wins: 13, podiums: 25, poles: 15, carName: "W11", notable: "DAS system, 7th consecutive double", drivers: [{ name: "Lewis Hamilton", number: 44, points: 347, position: 1, nationality: "GBR" }, { name: "Valtteri Bottas", number: 77, points: 223, position: 2, nationality: "FIN" }] },
    { year: 2019, position: 1, points: 739, wins: 15, podiums: 32, poles: 10, carName: "W10", notable: "6th consecutive double championship", drivers: [{ name: "Lewis Hamilton", number: 44, points: 413, position: 1, nationality: "GBR" }, { name: "Valtteri Bottas", number: 77, points: 326, position: 2, nationality: "FIN" }] },
    { year: 2018, position: 1, points: 655, wins: 11, podiums: 25, poles: 11, carName: "W09", notable: "5th consecutive double championship", drivers: [{ name: "Lewis Hamilton", number: 44, points: 408, position: 1, nationality: "GBR" }, { name: "Valtteri Bottas", number: 77, points: 247, position: 5, nationality: "FIN" }] },
    { year: 2017, position: 1, points: 668, wins: 12, podiums: 26, poles: 15, carName: "W08", notable: "4th consecutive double championship", drivers: [{ name: "Lewis Hamilton", number: 44, points: 363, position: 1, nationality: "GBR" }, { name: "Valtteri Bottas", number: 77, points: 305, position: 3, nationality: "FIN" }] },
    { year: 2016, position: 1, points: 765, wins: 19, podiums: 33, poles: 20, carName: "W07", notable: "Record points, Rosberg wins then retires", drivers: [{ name: "Nico Rosberg", number: 6, points: 385, position: 1, nationality: "DEU" }, { name: "Lewis Hamilton", number: 44, points: 380, position: 2, nationality: "GBR" }] },
    { year: 2015, position: 1, points: 703, wins: 16, podiums: 32, poles: 18, carName: "W06", notable: "3rd consecutive double championship", drivers: [{ name: "Lewis Hamilton", number: 44, points: 381, position: 1, nationality: "GBR" }, { name: "Nico Rosberg", number: 6, points: 322, position: 2, nationality: "DEU" }] },
    { year: 2014, position: 1, points: 701, wins: 16, podiums: 31, poles: 18, carName: "W05", notable: "Start of hybrid dominance era", drivers: [{ name: "Lewis Hamilton", number: 44, points: 384, position: 1, nationality: "GBR" }, { name: "Nico Rosberg", number: 6, points: 317, position: 2, nationality: "DEU" }] },
    { year: 2013, position: 2, points: 360, wins: 3, podiums: 9, poles: 5, carName: "W04", notable: "Hamilton's first Mercedes year", drivers: [{ name: "Nico Rosberg", number: 6, points: 171, position: 6, nationality: "DEU" }, { name: "Lewis Hamilton", number: 44, points: 189, position: 4, nationality: "GBR" }] },
    { year: 2012, position: 5, points: 142, wins: 1, podiums: 6, poles: 2, carName: "W03", notable: "Schumacher's final season", drivers: [{ name: "Nico Rosberg", number: 6, points: 93, position: 9, nationality: "DEU" }, { name: "Michael Schumacher", number: 7, points: 49, position: 13, nationality: "DEU" }] },
  ],
  "red-bull-racing": [
    { year: 2024, position: 1, points: 589, wins: 9, podiums: 18, poles: 8, carName: "RB20", notable: "Constructors' champion, Verstappen 4th title", drivers: [{ name: "Max Verstappen", number: 1, points: 437, position: 1, nationality: "NLD" }, { name: "Sergio Perez", number: 11, points: 152, position: 8, nationality: "MEX" }] },
    { year: 2023, position: 1, points: 860, wins: 21, podiums: 30, poles: 14, carName: "RB19", notable: "Most dominant season ever, 21/22 wins", drivers: [{ name: "Max Verstappen", number: 1, points: 575, position: 1, nationality: "NLD" }, { name: "Sergio Perez", number: 11, points: 285, position: 2, nationality: "MEX" }] },
    { year: 2022, position: 1, points: 759, wins: 17, podiums: 28, poles: 8, carName: "RB18", notable: "Return to glory with new regulations", drivers: [{ name: "Max Verstappen", number: 1, points: 454, position: 1, nationality: "NLD" }, { name: "Sergio Perez", number: 11, points: 305, position: 3, nationality: "MEX" }] },
    { year: 2021, position: 2, points: 585.5, wins: 10, podiums: 18, poles: 10, carName: "RB16B", notable: "Verstappen's first title in Abu Dhabi", drivers: [{ name: "Max Verstappen", number: 33, points: 395.5, position: 1, nationality: "NLD" }, { name: "Sergio Perez", number: 11, points: 190, position: 4, nationality: "MEX" }] },
    { year: 2013, position: 1, points: 596, wins: 13, podiums: 21, poles: 9, carName: "RB9", notable: "Vettel's 4th title, 9 wins in a row", drivers: [{ name: "Sebastian Vettel", number: 1, points: 397, position: 1, nationality: "DEU" }, { name: "Mark Webber", number: 2, points: 199, position: 3, nationality: "AUS" }] },
    { year: 2012, position: 1, points: 460, wins: 7, podiums: 14, poles: 8, carName: "RB8", notable: "Vettel's 3rd title in Brazil drama", drivers: [{ name: "Sebastian Vettel", number: 1, points: 281, position: 1, nationality: "DEU" }, { name: "Mark Webber", number: 2, points: 179, position: 6, nationality: "AUS" }] },
    { year: 2011, position: 1, points: 650, wins: 12, podiums: 27, poles: 18, carName: "RB7", notable: "Dominant blown diffuser car", drivers: [{ name: "Sebastian Vettel", number: 1, points: 392, position: 1, nationality: "DEU" }, { name: "Mark Webber", number: 2, points: 258, position: 3, nationality: "AUS" }] },
    { year: 2010, position: 1, points: 498, wins: 9, podiums: 20, poles: 15, carName: "RB6", notable: "First constructors' title for Red Bull", drivers: [{ name: "Sebastian Vettel", number: 5, points: 256, position: 1, nationality: "DEU" }, { name: "Mark Webber", number: 6, points: 242, position: 3, nationality: "AUS" }] },
  ],
  "ferrari": [
    { year: 2024, position: 2, points: 557, wins: 5, podiums: 15, poles: 4, carName: "SF-24", notable: "Strong comeback, close to Red Bull", drivers: [{ name: "Charles Leclerc", number: 16, points: 356, position: 3, nationality: "MCO" }, { name: "Carlos Sainz", number: 55, points: 290, position: 5, nationality: "ESP" }] },
    { year: 2023, position: 3, points: 406, wins: 1, podiums: 6, poles: 5, carName: "SF-23", notable: "Inconsistent, strong qualifying race pace gap", drivers: [{ name: "Charles Leclerc", number: 16, points: 206, position: 5, nationality: "MCO" }, { name: "Carlos Sainz", number: 55, points: 200, position: 7, nationality: "ESP" }] },
    { year: 2022, position: 2, points: 554, wins: 4, podiums: 12, poles: 9, carName: "F1-75", notable: "Strong start, development stalled", drivers: [{ name: "Charles Leclerc", number: 16, points: 308, position: 2, nationality: "MCO" }, { name: "Carlos Sainz", number: 55, points: 246, position: 5, nationality: "ESP" }] },
    { year: 2004, position: 1, points: 262, wins: 15, podiums: 30, poles: 12, carName: "F2004", notable: "Most dominant Ferrari ever", drivers: [{ name: "Michael Schumacher", number: 1, points: 148, position: 1, nationality: "DEU" }, { name: "Rubens Barrichello", number: 2, points: 114, position: 2, nationality: "BRA" }] },
    { year: 2003, position: 1, points: 158, wins: 8, podiums: 16, poles: 7, carName: "F2003-GA", notable: "Closest title fight, Schumacher 6th", drivers: [{ name: "Michael Schumacher", number: 1, points: 93, position: 1, nationality: "DEU" }, { name: "Rubens Barrichello", number: 2, points: 65, position: 4, nationality: "BRA" }] },
    { year: 2002, position: 1, points: 221, wins: 15, podiums: 28, poles: 11, carName: "F2002", notable: "Schumacher won every race but one", drivers: [{ name: "Michael Schumacher", number: 1, points: 144, position: 1, nationality: "DEU" }, { name: "Rubens Barrichello", number: 2, points: 77, position: 2, nationality: "BRA" }] },
    { year: 2000, position: 1, points: 170, wins: 10, podiums: 21, poles: 10, carName: "F1-2000", notable: "Ended 21-year title drought", drivers: [{ name: "Michael Schumacher", number: 3, points: 108, position: 1, nationality: "DEU" }, { name: "Rubens Barrichello", number: 4, points: 62, position: 4, nationality: "BRA" }] },
  ],
  "mclaren": [
    { year: 2024, position: 1, points: 666, wins: 6, podiums: 18, poles: 8, carName: "MCL38", notable: "First constructors' title since 1998", drivers: [{ name: "Lando Norris", number: 4, points: 374, position: 2, nationality: "GBR" }, { name: "Oscar Piastri", number: 81, points: 292, position: 4, nationality: "AUS" }] },
    { year: 2023, position: 4, points: 302, wins: 0, podiums: 2, poles: 0, carName: "MCL60", notable: "Mid-season transformation", drivers: [{ name: "Lando Norris", number: 4, points: 205, position: 6, nationality: "GBR" }, { name: "Oscar Piastri", number: 81, points: 97, position: 9, nationality: "AUS" }] },
    { year: 2008, position: 2, points: 151, wins: 6, podiums: 12, poles: 7, carName: "MP4-23", notable: "Hamilton's first championship", drivers: [{ name: "Lewis Hamilton", number: 22, points: 98, position: 1, nationality: "GBR" }, { name: "Heikki Kovalainen", number: 23, points: 53, position: 7, nationality: "FIN" }] },
    { year: 1998, position: 1, points: 156, wins: 9, podiums: 17, poles: 12, carName: "MP4/13", notable: "Hakkinen's first title, Mercedes era begins", drivers: [{ name: "Mika Hakkinen", number: 8, points: 100, position: 1, nationality: "FIN" }, { name: "David Coulthard", number: 7, points: 56, position: 3, nationality: "GBR" }] },
    { year: 1988, position: 1, points: 199, wins: 15, podiums: 25, poles: 15, carName: "MP4/4", notable: "Most dominant season ever, 15/16 wins", drivers: [{ name: "Ayrton Senna", number: 12, points: 90, position: 1, nationality: "BRA" }, { name: "Alain Prost", number: 11, points: 105, position: 2, nationality: "FRA" }] },
  ],
  "aston-martin": [
    { year: 2024, position: 5, points: 94, wins: 0, podiums: 0, poles: 0, carName: "AMR24", notable: "Regression from 2023 highs", drivers: [{ name: "Fernando Alonso", number: 14, points: 70, position: 9, nationality: "ESP" }, { name: "Lance Stroll", number: 18, points: 24, position: 13, nationality: "CAN" }] },
    { year: 2023, position: 5, points: 280, wins: 0, podiums: 8, poles: 0, carName: "AMR23", notable: "Surprise front-runner, Alonso 8 podiums", drivers: [{ name: "Fernando Alonso", number: 14, points: 206, position: 4, nationality: "ESP" }, { name: "Lance Stroll", number: 18, points: 74, position: 10, nationality: "CAN" }] },
    { year: 2022, position: 7, points: 55, wins: 0, podiums: 0, poles: 0, carName: "AMR22", notable: "Difficult first year back", drivers: [{ name: "Sebastian Vettel", number: 5, points: 37, position: 10, nationality: "DEU" }, { name: "Lance Stroll", number: 18, points: 18, position: 15, nationality: "CAN" }] },
  ],
  "alpine": [
    { year: 2024, position: 6, points: 65, wins: 0, podiums: 0, poles: 0, carName: "A524", notable: "Difficult season, focus on 2025", drivers: [{ name: "Esteban Ocon", number: 31, points: 38, position: 11, nationality: "FRA" }, { name: "Pierre Gasly", number: 10, points: 27, position: 12, nationality: "FRA" }] },
    { year: 2022, position: 4, points: 173, wins: 0, podiums: 0, poles: 0, carName: "A522", notable: "Best of the rest behind top 3", drivers: [{ name: "Esteban Ocon", number: 31, points: 92, position: 8, nationality: "FRA" }, { name: "Fernando Alonso", number: 14, points: 81, position: 9, nationality: "ESP" }] },
    { year: 2006, position: 1, points: 206, wins: 8, podiums: 17, poles: 7, carName: "R26", notable: "Alonso's first title as Renault", drivers: [{ name: "Fernando Alonso", number: 14, points: 134, position: 1, nationality: "ESP" }, { name: "Giancarlo Fisichella", number: 5, points: 72, position: 4, nationality: "ITA" }] },
    { year: 2005, position: 1, points: 191, wins: 8, podiums: 16, poles: 6, carName: "R25", notable: "Ended Ferrari dominance", drivers: [{ name: "Fernando Alonso", number: 5, points: 133, position: 1, nationality: "ESP" }, { name: "Giancarlo Fisichella", number: 6, points: 58, position: 5, nationality: "ITA" }] },
  ],
  "williams": [
    { year: 2024, position: 9, points: 17, wins: 0, podiums: 0, poles: 0, carName: "FW46", notable: "Rebuilding under new leadership", drivers: [{ name: "Alexander Albon", number: 23, points: 12, position: 16, nationality: "THA" }, { name: "Logan Sargeant", number: 2, points: 0, position: 22, nationality: "USA" }] },
    { year: 1997, position: 1, points: 123, wins: 8, podiums: 16, poles: 12, carName: "FW19", notable: "Villeneuve's title, last Williams championship", drivers: [{ name: "Jacques Villeneuve", number: 3, points: 81, position: 1, nationality: "CAN" }, { name: "Heinz-Harald Frentzen", number: 4, points: 42, position: 4, nationality: "DEU" }] },
    { year: 1996, position: 1, points: 175, wins: 12, podiums: 21, poles: 12, carName: "FW18", notable: "Dominant car, Hill wins title", drivers: [{ name: "Damon Hill", number: 5, points: 97, position: 1, nationality: "GBR" }, { name: "Jacques Villeneuve", number: 6, points: 78, position: 2, nationality: "CAN" }] },
    { year: 1992, position: 1, points: 164, wins: 10, podiums: 21, poles: 15, carName: "FW14B", notable: "Active suspension masterpiece", drivers: [{ name: "Nigel Mansell", number: 5, points: 108, position: 1, nationality: "GBR" }, { name: "Riccardo Patrese", number: 6, points: 56, position: 2, nationality: "ITA" }] },
  ],
  "rb": [
    { year: 2024, position: 8, points: 46, wins: 0, podiums: 0, poles: 0, carName: "VCARB 01", notable: "First year as RB, solid midfield", drivers: [{ name: "Yuki Tsunoda", number: 22, points: 30, position: 12, nationality: "JPN" }, { name: "Daniel Ricciardo", number: 3, points: 12, position: 17, nationality: "AUS" }] },
    { year: 2020, position: 7, points: 107, wins: 1, podiums: 1, poles: 0, carName: "AT01", notable: "Gasly's shock Monza victory", drivers: [{ name: "Pierre Gasly", number: 10, points: 75, position: 10, nationality: "FRA" }, { name: "Daniil Kvyat", number: 26, points: 32, position: 14, nationality: "RUS" }] },
    { year: 2008, position: 6, points: 39, wins: 1, podiums: 1, poles: 1, carName: "STR3", notable: "Vettel's miracle Monza win", drivers: [{ name: "Sebastian Vettel", number: 15, points: 35, position: 8, nationality: "DEU" }, { name: "Sebastien Bourdais", number: 14, points: 4, position: 17, nationality: "FRA" }] },
  ],
  "sauber": [
    { year: 2024, position: 10, points: 4, wins: 0, podiums: 0, poles: 0, carName: "C44", notable: "Tough season for new Stake/Kick identity", drivers: [{ name: "Valtteri Bottas", number: 77, points: 4, position: 19, nationality: "FIN" }, { name: "Zhou Guanyu", number: 24, points: 0, position: 23, nationality: "CHN" }] },
    { year: 2012, position: 6, points: 126, wins: 0, podiums: 3, poles: 0, carName: "C31", notable: "Perez's three podiums", drivers: [{ name: "Kamui Kobayashi", number: 14, points: 60, position: 12, nationality: "JPN" }, { name: "Sergio Perez", number: 15, points: 66, position: 11, nationality: "MEX" }] },
    { year: 2008, position: 3, points: 135, wins: 1, podiums: 8, poles: 1, carName: "C27", notable: "BMW Sauber, Kubica's only win", drivers: [{ name: "Robert Kubica", number: 4, points: 75, position: 4, nationality: "POL" }, { name: "Nick Heidfeld", number: 3, points: 60, position: 7, nationality: "DEU" }] },
  ],
  "haas": [
    { year: 2024, position: 7, points: 58, wins: 0, podiums: 0, poles: 0, carName: "VF-24", notable: "Best constructors' finish since 2018", drivers: [{ name: "Nico Hulkenberg", number: 27, points: 41, position: 11, nationality: "DEU" }, { name: "Kevin Magnussen", number: 20, points: 16, position: 15, nationality: "DNK" }] },
    { year: 2022, position: 8, points: 37, wins: 0, podiums: 0, poles: 1, carName: "VF-22", notable: "Magnussen's shock Brazil pole", drivers: [{ name: "Kevin Magnussen", number: 20, points: 25, position: 13, nationality: "DNK" }, { name: "Mick Schumacher", number: 47, points: 12, position: 16, nationality: "DEU" }] },
  ],
};

interface TeamSeasonTimelineProps {
  team: Team;
  history: TeamSeasonStats[];
}

export function TeamSeasonTimeline({ team, history }: TeamSeasonTimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedYear, setExpandedYear] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll(".season-row"), {
        opacity: 0,
        x: -30,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.05,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  // Transform API history data to match the expected format with carName and notable
  const apiSeasons = history.map((h) => ({
    year: h.season,
    position: h.position,
    points: h.points,
    wins: h.wins,
    podiums: h.podiums,
    poles: h.poles,
    drivers: h.drivers.map((d) => ({
      name: d.name,
      number: d.number,
      points: d.points,
      position: d.position,
      nationality: "", // Not available in API response
    })),
    carName: "", // Not available in API response
    notable: "", // Not available in API response
  }));

  // Use static data which has carName and notable, fallback to API data
  const staticSeasons = TEAM_SEASON_HISTORY[team.id] || [];
  const seasons = staticSeasons.length > 0 ? staticSeasons : apiSeasons;

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SplitText text="SEASON TIMELINE" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">Every season in {team.name}'s Formula 1 history</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]" role="table">
            <thead>
              <tr className="border-b border-border-hairline">
                <th className="text-left py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Season</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Car</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Pos</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Points</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Wins</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Podiums</th>
                <th className="text-center py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Poles</th>
                <th className="text-left py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Drivers</th>
                <th className="text-left py-4 px-4 font-semibold text-secondary uppercase tracking-wider text-label">Notable</th>
              </tr>
            </thead>
            <tbody>
              {seasons.map((season, index) => (
                <SeasonRow
                  key={season.year}
                  season={season}
                  teamColour={team.colour}
                  teamSecondaryColour={team.secondaryColour || team.colour}
                  isExpanded={expandedYear === season.year}
                  onToggle={() => setExpandedYear(expandedYear === season.year ? null : season.year)}
                  index={index}
                />
              ))}
            </tbody>
          </table>
        </div>

        {seasons.length === 0 && (
          <div className="text-center py-16 text-secondary">
            <p>Season history not available for this team.</p>
          </div>
        )}
      </Container>
    </section>
  );
}

interface SeasonRowProps {
  season: typeof TEAM_SEASON_HISTORY[keyof typeof TEAM_SEASON_HISTORY][0];
  teamColour: string;
  teamSecondaryColour: string;
  isExpanded: boolean;
  onToggle: () => void;
  index: number;
}

function SeasonRow({ season, teamColour, teamSecondaryColour, isExpanded, onToggle, index }: SeasonRowProps) {
  const isChampion = season.position === 1;

  return (
    <>
      <tr
        className={`season-row transition-all duration-300 cursor-pointer ${isChampion ? "bg-yellow-500/5" : ""}`}
        style={{ transitionDelay: `${index * 0.03}s` } as React.CSSProperties}
        onClick={onToggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onToggle(); }}
        tabIndex={0}
        role="button"
        aria-expanded={isExpanded}
      >
        <td className="py-4 px-4 font-mono-tabular font-semibold text-primary">
          {season.year}
        </td>
        <td className="py-4 px-4 text-center">
          <GlassBadge variant="team" size="sm" teamAccent={teamColour} className="px-3 py-1">
            {season.carName}
          </GlassBadge>
        </td>
        <td className="py-4 px-4 text-center font-display-bold text-xl" style={{ color: isChampion ? "#F5A623" : "inherit" } as React.CSSProperties}>
          {isChampion ? "🏆 1" : season.position}
        </td>
        <td className="py-4 px-4 text-center text-primary font-mono-tabular">{season.points.toLocaleString()}</td>
        <td className="py-4 px-4 text-center text-primary font-semibold">{season.wins}</td>
        <td className="py-4 px-4 text-center text-primary">{season.podiums}</td>
        <td className="py-4 px-4 text-center text-primary">{season.poles}</td>
        <td className="py-4 px-4">
          <div className="flex flex-wrap gap-1">
            {season.drivers.map((d) => (
              <GlassBadge key={d.number} variant="outline" size="sm" className="px-2 py-0.5" title={`${d.name} - ${d.points} pts`}>
                #{d.number}
              </GlassBadge>
            ))}
          </div>
        </td>
        <td className="py-4 px-4 text-body-sm text-secondary max-w-xs truncate">
          {season.notable}
        </td>
      </tr>

      {isExpanded && (
        <tr className="season-detail-row">
          <td colSpan={9} className="py-0 px-4">
            <div className="bg-obsidian-900/80 border-t border-border-hairline border-b border-border-hairline p-6 animate-slide-down">
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="text-label font-semibold uppercase tracking-wider text-secondary mb-3">Driver Lineup</h4>
                  <div className="space-y-2">
                    {season.drivers.map((d) => (
                      <div key={d.number} className="flex items-center justify-between py-2 border-b border-border-hairline">
                        <div className="flex items-center gap-3">
                          <Flag code={d.nationality} size="sm" />
                          <span className="font-medium text-primary">{d.name}</span>
                          <GlassBadge variant="team" size="sm" teamAccent={teamColour} className="px-2 py-0.5">
                            #{d.number}
                          </GlassBadge>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-primary font-mono-tabular">{d.points} pts</div>
                          <div className="text-micro text-secondary">P{d.position}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-label font-semibold uppercase tracking-wider text-secondary mb-3">Season Summary</h4>
                  <dl className="space-y-2 text-body-sm">
                    <div className="flex justify-between">
                      <dt className="text-secondary">Championship Position</dt>
                      <dd className="font-semibold text-primary">{season.position}{getOrdinalSuffix(season.position)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-secondary">Total Points</dt>
                      <dd className="font-semibold text-primary font-mono-tabular">{season.points.toLocaleString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-secondary">Race Wins</dt>
                      <dd className="font-semibold text-primary">{season.wins}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-secondary">Podium Finishes</dt>
                      <dd className="font-semibold text-primary">{season.podiums}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-secondary">Pole Positions</dt>
                      <dd className="font-semibold text-primary">{season.poles}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-secondary">Car</dt>
                      <dd className="font-semibold text-primary">{season.carName}</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h4 className="text-label font-semibold uppercase tracking-wider text-secondary mb-3">Notable Achievement</h4>
                  <p className="text-body-sm text-secondary leading-relaxed">{season.notable}</p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function getOrdinalSuffix(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
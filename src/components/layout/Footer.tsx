"use client";

import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { GlassButton } from "@/components/ui/GlassButton";
import { GitBranch, MessageSquare, Play, Camera, Globe, Database, Scale } from "lucide-react";

const footerLinks = {
  explore: [
    { href: "/teams", label: "Teams" },
    { href: "/drivers", label: "Drivers" },
    { href: "/circuits", label: "Circuits" },
    { href: "/championship", label: "Championship" },
    { href: "/calendar", label: "Calendar" },
    { href: "/races", label: "Race Results" },
  ],
  resources: [
    { href: "/about", label: "About" },
    { href: "/methodology", label: "Methodology" },
    { href: "/sources", label: "Data Sources" },
    { href: "/api", label: "API Docs" },
    { href: "/changelog", label: "Changelog" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/cookies", label: "Cookie Policy" },
    { href: "/accessibility", label: "Accessibility" },
  ],
};

const socialLinks = [
  { href: "https://github.com", label: "GitHub", icon: GitBranch, external: true },
  { href: "https://twitter.com", label: "Twitter", icon: MessageSquare, external: true },
  { href: "https://youtube.com", label: "YouTube", icon: Play, external: true },
  { href: "https://instagram.com", label: "Instagram", icon: Camera, external: true },
];

const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative glass border-t border-hairline" role="contentinfo" style={{ backdropFilter: "blur(20px) saturate(160%)" }}>
      <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/80 to-transparent pointer-events-none" />
      <Container size="2xl" padding="lg">
        <div className="relative py-12 lg:py-16 z-10">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-6">
            <div className="col-span-2 lg:col-span-2">
              <Link href="/" className="flex items-center gap-2 font-display-bold text-heading-lg text-primary mb-6" aria-label="F1 Databook Home">
                <span className="text-accent-primary">F1</span>
                <span>DATABOOK</span>
              </Link>
              <p className="text-body text-secondary max-w-xs mb-6">
                A premium, cinematic Formula 1 experience. Explore teams, drivers, circuits, championships and race history with unprecedented depth.
              </p>
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.external ? "_blank" : undefined}
                    rel={social.external ? "noopener noreferrer" : undefined}
                    className="glass-btn h-10 w-10 p-0 rounded-full text-secondary hover:text-primary hover:bg-white/5 hover:border-hairline-strong transition-all duration-fast focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2"
                    aria-label={social.label}
                  >
                    <social.icon className="h-5 w-5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-heading-sm text-primary mb-4">Explore</h3>
              <nav aria-label="Explore links">
                <ul className="space-y-3">
                  {footerLinks.explore.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-body-sm text-secondary hover:text-accent-primary transition-colors duration-fast focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="font-display text-heading-sm text-primary mb-4">Resources</h3>
              <nav aria-label="Resource links">
                <ul className="space-y-3">
                  {footerLinks.resources.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-body-sm text-secondary hover:text-accent-primary transition-colors duration-fast focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="font-display text-heading-sm text-primary mb-4">Legal</h3>
              <nav aria-label="Legal links">
                <ul className="space-y-3">
                  {footerLinks.legal.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-body-sm text-secondary hover:text-accent-primary transition-colors duration-fast focus-visible:outline-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 rounded-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="font-display text-heading-sm text-primary mb-4">Data &amp; Attribution</h3>
              <ul className="space-y-3 text-body-sm text-secondary">
                <li className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-muted" aria-hidden="true" />
                  <span>OpenF1 API</span>
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="h-4 w-4 text-muted" aria-hidden="true" />
                  <span>Curated historical datasets</span>
                </li>
                <li className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-muted" aria-hidden="true" />
                  <span>Verified statistics only</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="relative mt-12 pt-8 border-t border-hairline flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <p className="text-body-sm text-muted">
              © {currentYear} F1 Databook. An independent project not affiliated with Formula 1, FIA, or FOM.
            </p>
            <p className="text-body-sm text-muted">
              All team names, logos, and driver images are property of their respective owners.
            </p>
            <div className="flex items-center gap-4 text-micro text-muted font-mono-tabular">
              <span>v1.0.0</span>
              <span className="text-hairline">•</span>
              <span>Built with Next.js, Tailwind, GSAP &amp; Motion</span>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
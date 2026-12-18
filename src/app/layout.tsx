import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Anton, Inter, IBM_Plex_Mono } from "next/font/google";
import { PageTransition } from "@/components/animations/PageTransition";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const anton = Anton({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://f1databook.com"),
  title: {
    default: "F1 Databook — Formula One Cinematic Experience",
    template: "%s | F1 Databook",
  },
  description: "A premium, cinematic Formula 1 experience. Teams, drivers, circuits, championships, and race history.",
  keywords: ["Formula 1", "F1", "motorsport", "racing", "teams", "drivers", "circuits", "championship"],
  authors: [{ name: "F1 Databook" }],
  creator: "F1 Databook",
  publisher: "F1 Databook",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://f1databook.com",
    siteName: "F1 Databook",
    title: "F1 Databook — Formula One Cinematic Experience",
    description: "A premium, cinematic Formula 1 experience.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "F1 Databook",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "F1 Databook",
    description: "A premium, cinematic Formula 1 experience.",
    images: ["/og-image.jpg"],
  },
  verification: {
    other: {
      "google-site-verification": "TBD",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-accent-primary focus:text-white focus:rounded-lg focus:font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Skip to main content
        </a>
        <Suspense fallback={<header className="h-16 bg-background/95 backdrop-blur-md border-b border-default" aria-busy="true" />}>
          <Header />
        </Suspense>
        <PageTransition variant="fade">
          {children}
        </PageTransition>
      </body>
    </html>
  );
}
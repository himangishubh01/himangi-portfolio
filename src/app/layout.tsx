import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { profile } from "@/config/profile";
import { siteUrl } from "@/lib/utils";

// Body: IBM Plex Sans. Headlines: IBM Plex Sans Condensed — an engineering-documentation voice.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
const display = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const title = `${profile.name} — ${profile.headline}`;
const description =
  "Portfolio of Shubh Himangi, an M.Tech (AI/ML) student at BIT Mesra working on Generative AI, RAG, knowledge graphs and data science. Experience, projects, resume and contact details.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: title, template: `%s · ${profile.name}` },
  description,
  applicationName: `${profile.name} — Portfolio`,
  authors: [{ name: profile.fullName }],
  keywords: [
    "Himangi",
    "Shubh Himangi",
    "AI/ML Engineer",
    "Generative AI",
    "Data Science",
    "RAG",
    "Knowledge Graphs",
    "Neo4j",
    "BIT Mesra",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title,
    description,
    siteName: `${profile.name} — Portfolio`,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a1c28" },
    { media: "(prefers-color-scheme: light)", color: "#f3f6f8" },
  ],
};

// Applies the saved theme before first paint to avoid a flash. Dark is the default.
const themeScript = `(function(){try{if(localStorage.getItem("theme")==="light"){document.documentElement.classList.remove("dark")}}catch(e){}})();`;

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.fullName,
  alternateName: profile.name,
  jobTitle: "AI/ML Engineer",
  email: `mailto:${profile.email}`,
  url: siteUrl(),
  sameAs: [profile.github.url, profile.linkedin.url, ...(profile.leetcode.url ? [profile.leetcode.url] : [])],
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Birla Institute of Technology, Mesra" },
    { "@type": "CollegeOrUniversity", name: "Hemwati Nandan Bahuguna Garhwal University" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

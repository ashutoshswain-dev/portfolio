import type { Metadata, Viewport } from "next";
import { Instrument_Serif, IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
};

function resolveSiteUrl(): URL {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://ashutoshswain.dev");
  try {
    return new URL(candidate);
  } catch {
    return new URL("https://ashutoshswain.dev");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: {
    default: "Ashutosh Swain — Full-Stack & Retrieval Systems",
    template: "%s — Ashutosh Swain",
  },
  description:
    "Software engineer in Bhubaneswar building commercial billing backends, hybrid policy retrieval, and internal operations tools with TypeScript, Python, and PostgreSQL.",
  openGraph: {
    title: "Ashutosh Swain — Full-Stack & Retrieval Systems",
    description:
      "Selected work by Ashutosh Swain: TradeOS, Veritas Policy Agent, Vortexx Ops, and HRMS Platform.",
    type: "website",
    locale: "en_US",
    siteName: "Ashutosh Swain",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashutosh Swain — Full-Stack & Retrieval Systems",
    description:
      "Selected work by Ashutosh Swain: TradeOS, Veritas Policy Agent, Vortexx Ops, and HRMS Platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans antialiased bg-[#0A0A0B] text-[#F4F2EC] selection:bg-[#F4F2EC] selection:text-[#0A0A0B]">
        {children}
        {/* Subtle static paper/film grain (2.5% opacity, zero animation cost) */}
        <div aria-hidden="true" className="editorial-grain" />
      </body>
    </html>
  );
}

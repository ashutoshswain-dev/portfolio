import type { Metadata, Viewport } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#000000",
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
    default: "Ashutosh Swain — Full-Stack & AI Systems",
    template: "%s — Ashutosh Swain",
  },
  description:
    "Full-Stack Engineer & AI Systems Builder based in Bhubaneswar, India. Interactive monochrome 3D experience featuring TradeOS, Veritas Policy Agent, Vortexx Ops, and HRMS Platform.",
  openGraph: {
    title: "Ashutosh Swain — Full-Stack & AI Systems",
    description:
      "Production systems for commercial operations, hybrid retrieval AI, and real-time client ops — built with TypeScript, Python, PostgreSQL, and Docker.",
    type: "website",
    locale: "en_US",
    siteName: "Ashutosh Swain",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashutosh Swain — Full-Stack & AI Systems",
    description:
      "Interactive monochrome 3D portfolio featuring TradeOS, Veritas Policy Agent, Vortexx Ops, and HRMS Platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${ibmPlexMono.variable}`}>
      <body className="font-sans antialiased bg-[#000000] text-[#FFFFFF] selection:bg-[#FFFFFF] selection:text-[#000000]">
        {children}
      </body>
    </html>
  );
}

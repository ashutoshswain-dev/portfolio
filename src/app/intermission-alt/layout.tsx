import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Celestial Race — Reel 02-ALT",
  description:
    "Interactive mythic intermission preview featuring Surya Dev, Lord Kartikeya, Lord Vishnu, and Lord Ganesha.",
};

export default function IntermissionAltLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

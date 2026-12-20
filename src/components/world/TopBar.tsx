"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, FileText, Search, Volume2, VolumeX, X } from "lucide-react";
import { OWNER } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

export type ChapterLabel =
  | "00 ASSEMBLY"
  | "01 LIFTOFF"
  | "01.5 FLYBY"
  | "02 ORBIT"
  | "03 WORK"
  | "INTERMISSION"
  | "04 ABOUT"
  | "05 LAB"
  | "06 TOUCHDOWN"
  | "PLAIN MODE";

interface TopBarProps {
  chapter: ChapterLabel;
  surface: "void" | "alabaster";
  recruiterMode: boolean;
  muted: boolean;
  intermissionVariant?: "sitcom" | "mythology";
  onToggleIntermissionVariant?: () => void;
  onToggleMute: () => void;
  onToggleRecruiterMode: () => void;
  onOpenAsk: () => void;
  onOpenContact: () => void;
  onNavigateChapter: (target: "work" | "about" | "lab" | "reentry" | "top") => void;
}

export function TopBar({
  chapter,
  surface,
  recruiterMode,
  muted,
  intermissionVariant = "sitcom",
  onToggleIntermissionVariant,
  onToggleMute,
  onToggleRecruiterMode,
  onOpenAsk,
  onOpenContact,
  onNavigateChapter,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isDark = surface === "void" && !recruiterMode;

  const wordmarkClass = isDark ? "text-[#FFFFFF]" : "text-[#0A0A0B]";
  const chapterClass = isDark ? "text-[#8E93A2]" : "text-[#5A5F6E]";
  const primaryPill = isDark
    ? "border-white/25 bg-[#0D0E12]/80 text-[#FFFFFF] mono-pill-dark"
    : "border-black/15 bg-[#FFFFFF]/90 text-[#0A0A0B] mono-pill-light";

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function handleNav(target: "work" | "about" | "lab" | "reentry" | "top") {
    studioAudio.playClick();
    setMenuOpen(false);
    onNavigateChapter(target);
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-4 sm:px-6 lg:px-10 pt-3.5 pointer-events-none">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-4">
          {/* Left: Minimalist Wordmark + Live Chapter Indicator (desktop lg+ only) */}
          <div className={`pointer-events-auto shrink-0 inline-flex items-center rounded-full border backdrop-blur-md transition-colors ${primaryPill}`}>
            <button
              type="button"
              onClick={() => handleNav("top")}
              className={`min-h-[44px] inline-flex items-center pl-4 pr-3.5 lg:pr-3 font-sans text-xs sm:text-sm font-semibold tracking-[0.2em] transition-colors cursor-pointer whitespace-nowrap ${wordmarkClass}`}
            >
              {OWNER.shortName}
            </button>
            <span className={`hidden lg:inline-block h-3 w-px ${isDark ? "bg-white/25" : "bg-black/20"}`} />
            <span className={`hidden lg:inline-block pl-3 pr-4 font-mono text-[10px] tracking-[0.2em] whitespace-nowrap transition-colors ${chapterClass}`}>
              {chapter}
            </span>
          </div>

          {/* Right: Clean 2-Pill Lusion Header (shrink-0 prevents clipping at 500–900px) */}
          <nav className="pointer-events-auto shrink-0 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                onOpenContact();
              }}
              className={`shrink-0 whitespace-nowrap min-h-[44px] inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-3.5 sm:px-4 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] backdrop-blur-md cursor-pointer ${primaryPill}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isDark ? "bg-[#FFFFFF]" : "bg-[#0A0A0B]"}`} />
              <span>Let&apos;s Talk</span>
            </button>

            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-label="Toggle studio menu"
              className={`shrink-0 whitespace-nowrap min-h-[44px] inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-3.5 sm:px-4 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] backdrop-blur-md cursor-pointer ${primaryPill}`}
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              <span className="inline-flex items-center gap-0.5">
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Full-Height Monochrome Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Studio navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#000000] text-[#FFFFFF] p-6 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans text-base font-semibold tracking-[0.18em]">
                {OWNER.shortName}
              </span>
              <button
                type="button"
                onClick={() => {
                  studioAudio.playClick();
                  setMenuOpen(false);
                }}
                className="mono-pill-dark inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] cursor-pointer"
              >
                Close <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-5xl grid gap-10 md:grid-cols-12 items-end">
              {/* Primary Chapter Links */}
              <div className="md:col-span-7 flex flex-col items-start gap-2">
                <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8E93A2] mb-2">
                  + Chapters
                </div>
                {(
                  [
                    { num: "01", label: "Liftoff & Orbit", target: "top" as const },
                    { num: "03", label: "Selected Work", target: "work" as const },
                    { num: "04", label: "About Me", target: "about" as const },
                    { num: "05", label: "Interactive Lab", target: "lab" as const },
                    { num: "06", label: "Touchdown", target: "reentry" as const },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.target}
                    type="button"
                    onClick={() => handleNav(item.target)}
                    className="group flex items-baseline gap-4 text-left font-sans text-4xl sm:text-6xl font-medium tracking-[-0.04em] text-[#FFFFFF]/80 hover:text-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-xs text-[#8E93A2] group-hover:text-[#FFFFFF]">
                      {item.num}
                    </span>
                    <span className="group-hover:translate-x-2 transition-transform">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Studio Tools & Direct Links */}
              <div className="md:col-span-5 space-y-3 border-t md:border-t-0 md:border-l border-white/12 pt-6 md:pt-0 md:pl-8">
                <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8E93A2] mb-3">
                  + Controls &amp; Links
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAsk();
                  }}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Search className="h-3.5 w-3.5" /> Ask Ashu
                  </span>
                  <kbd className="text-[10px] opacity-60">⌘K</kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleRecruiterMode();
                  }}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  <span>{recruiterMode ? "Return to 3D Story" : "Plain / Recruiter Mode"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                {onToggleIntermissionVariant && (
                  <button
                    type="button"
                    onClick={() => {
                      studioAudio.playClick();
                      onToggleIntermissionVariant();
                    }}
                    className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-white/20 px-5 py-3 font-mono text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    <span>Intermission Reel</span>
                    <span className="text-[10px] opacity-80">
                      {intermissionVariant === "sitcom" ? "01 SITCOM" : "02 CELESTIAL"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleMute}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-white/20 px-5 py-3 font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    Audio
                  </span>
                  <span className="text-[10px] opacity-70">{muted ? "OFF" : "ON"}</span>
                </button>

                <div className="grid grid-cols-1 gap-2 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={OWNER.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono-pill-dark inline-flex items-center justify-center gap-1 rounded-full border border-white/20 px-3 py-2.5 font-mono text-[10px] uppercase tracking-wider"
                      title={OWNER.githubUrl}
                    >
                      GitHub (Core) <ArrowUpRight className="h-3 w-3" />
                    </a>
                    <a
                      href={OWNER.secondaryGithubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono-pill-dark inline-flex items-center justify-center gap-1 rounded-full border border-white/20 px-3 py-2.5 font-mono text-[10px] uppercase tracking-wider"
                      title={OWNER.secondaryGithubUrl}
                    >
                      GitHub (R&amp;D) <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <a
                    href={OWNER.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFFFFF] text-[#000000] px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-wider hover:bg-[#E8ECF5]"
                  >
                    <FileText className="h-3 w-3" /> Resume PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#8E93A2]">
              <span>{OWNER.name} · {OWNER.location}</span>
              <span>{OWNER.coordinates}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

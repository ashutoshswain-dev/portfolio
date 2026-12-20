"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, FileText, Search, Volume2, VolumeX, X } from "lucide-react";
import { OWNER } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

export type ChapterLabel =
  | "Launch"
  | "Orbit"
  | "Work"
  | "Break"
  | "About"
  | "Lab"
  | "Return"
  | "Plain";

interface TopBarProps {
  chapter: ChapterLabel;
  surface: "void" | "paper";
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
  const { scrollYProgress } = useScroll();
  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const wordmarkClass = isDark ? "text-[#F4F2EC]" : "text-[#141413]";
  const chapterClass = isDark ? "text-[#9A9891]" : "text-[#5B5954]";
  const primaryPill = isDark
    ? "border-[#F4F2EC]/20 bg-[#121214]/94 md:bg-[#121214]/75 text-[#F4F2EC] mono-pill-dark"
    : "border-[#141413]/14 bg-[#FAF9F5]/95 md:bg-[#FAF9F5]/85 text-[#141413] mono-pill-light";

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
      {/* Minimal 1px scroll progress rule */}
      {!recruiterMode && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScale, transformOrigin: "left" }}
          className={`fixed inset-x-0 top-0 z-50 h-px pointer-events-none transition-colors ${
            isDark ? "bg-[#F4F2EC]/45" : "bg-[#141413]/35"
          }`}
        />
      )}

      <header className="fixed inset-x-0 top-0 z-40 px-4 sm:px-6 lg:px-10 pt-4 pointer-events-none">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-4">
          {/* Left: Quiet name mark + single section word on lg+ */}
          <div className={`pointer-events-auto shrink-0 inline-flex items-center rounded-full border md:backdrop-blur-md transition-colors ${primaryPill}`}>
            <button
              type="button"
              onClick={() => handleNav("top")}
              className={`min-h-[44px] inline-flex items-center pl-4 pr-4 lg:pr-3 font-sans text-xs sm:text-sm font-medium tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${wordmarkClass}`}
            >
              {OWNER.shortName}
            </button>
            <span className={`hidden lg:inline-block h-3 w-px ${isDark ? "bg-[#F4F2EC]/20" : "bg-[#141413]/15"}`} />
            <span className={`hidden lg:inline-block pl-3 pr-4 font-sans text-xs whitespace-nowrap transition-colors ${chapterClass}`}>
              {chapter}
            </span>
          </div>

          {/* Right: Two understated actions */}
          <nav className="pointer-events-auto shrink-0 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                onOpenContact();
              }}
              className={`shrink-0 whitespace-nowrap min-h-[44px] inline-flex items-center rounded-full border px-4 font-sans text-xs sm:text-[13px] font-medium md:backdrop-blur-md cursor-pointer ${primaryPill}`}
            >
              Contact
            </button>

            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-label="Toggle studio menu"
              className={`shrink-0 whitespace-nowrap min-h-[44px] inline-flex items-center rounded-full border px-4 font-sans text-xs sm:text-[13px] font-medium md:backdrop-blur-md cursor-pointer ${primaryPill}`}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </nav>
        </div>
      </header>

      {/* Full-Height Warm Charcoal Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Studio navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#0A0A0B] text-[#F4F2EC] p-6 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm font-medium tracking-[0.16em]">
                {OWNER.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  studioAudio.playClick();
                  setMenuOpen(false);
                }}
                className="mono-pill-dark min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#F4F2EC]/22 px-4 font-sans text-xs font-medium cursor-pointer"
              >
                Close <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-5xl grid gap-10 md:grid-cols-12 items-end my-8">
              <div className="md:col-span-7 flex flex-col items-start gap-1.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A9891] mb-2">
                  Index
                </div>
                {(
                  [
                    { label: "Top & launch", target: "top" as const },
                    { label: "Selected work", target: "work" as const },
                    { label: "About", target: "about" as const },
                    { label: "Desk lab", target: "lab" as const },
                    { label: "Contact & footer", target: "reentry" as const },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.target}
                    type="button"
                    onClick={() => handleNav(item.target)}
                    className="group text-left font-sans text-4xl sm:text-6xl font-medium tracking-[-0.035em] text-[#F4F2EC]/78 hover:text-[#F4F2EC] transition-colors cursor-pointer"
                  >
                    <span className="inline-block group-hover:translate-x-2 transition-transform duration-300 ease-out">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="md:col-span-5 space-y-2.5 border-t md:border-t-0 md:border-l border-[#F4F2EC]/12 pt-6 md:pt-0 md:pl-8">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A9891] mb-3">
                  Tools &amp; links
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAsk();
                  }}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-[#F4F2EC]/20 px-5 py-3 font-sans text-xs font-medium cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Search className="h-3.5 w-3.5" /> Search notes
                  </span>
                  <kbd className="font-mono text-[10px] opacity-65">⌘K</kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleRecruiterMode();
                  }}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-[#F4F2EC]/20 px-5 py-3 font-sans text-xs font-medium cursor-pointer"
                >
                  <span>{recruiterMode ? "Back to full site" : "Plain reading mode"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                {onToggleIntermissionVariant && (
                  <button
                    type="button"
                    onClick={() => {
                      studioAudio.playClick();
                      onToggleIntermissionVariant();
                    }}
                    className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-[#F4F2EC]/20 px-5 py-3 font-sans text-xs font-medium cursor-pointer"
                  >
                    <span>Intermission reel</span>
                    <span className="font-mono text-[10px] opacity-75">
                      {intermissionVariant === "sitcom" ? "Debug log" : "Celestial race"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onToggleMute}
                  className="mono-pill-dark flex w-full items-center justify-between rounded-full border border-[#F4F2EC]/20 px-5 py-3 font-sans text-xs font-medium cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    Sound
                  </span>
                  <span className="font-mono text-[10px] opacity-70">{muted ? "Off" : "On"}</span>
                </button>

                <div className="grid grid-cols-1 gap-2 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={OWNER.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono-pill-dark inline-flex items-center justify-center gap-1 rounded-full border border-[#F4F2EC]/20 px-3 py-2.5 font-sans text-xs font-medium"
                    >
                      GitHub <ArrowUpRight className="h-3 w-3" />
                    </a>
                    <a
                      href={OWNER.secondaryGithubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono-pill-dark inline-flex items-center justify-center gap-1 rounded-full border border-[#F4F2EC]/20 px-3 py-2.5 font-sans text-xs font-medium"
                    >
                      Archive <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <a
                    href={OWNER.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4F2EC] text-[#141413] px-4 py-2.5 font-sans text-xs font-medium hover:bg-[#E5E2D9] transition-colors"
                  >
                    <FileText className="h-3 w-3" /> Resume (PDF)
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9A9891]">
              <span>{OWNER.name} · {OWNER.location}</span>
              <span>{OWNER.timezone}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

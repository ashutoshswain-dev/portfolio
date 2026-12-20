"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Lenis from "lenis";
import { ArrowUpRight, ExternalLink, Magnet, ScanEye, Search } from "lucide-react";
import { OWNER, PROJECTS, ARCHIVE_PROJECTS } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";
import { TopBar, type ChapterLabel } from "./TopBar";
import { OdometerPreloader } from "./OdometerPreloader";
import { AstronautIntro } from "./AstronautIntro";
import { SatiricalIntermission } from "./SatiricalIntermission";
import { CosmicVahanaIntermission } from "./CosmicVahanaIntermission";
import { PeekBioCard } from "./PeekBioCard";
import { GravityCanvas } from "./GravityCanvas";
import { ReentryEpilogue } from "./ReentryEpilogue";
import { AskAshuModal } from "./AskAshuModal";
import { ContactDrawer } from "./ContactDrawer";
import { RecruiterMode } from "./RecruiterMode";
import { EditorialMediaSlot } from "./EditorialMediaSlot";

export interface StudioShellMedia {
  portrait: string | null;
  projects: Record<string, string | null>;
}

export function StudioShell({
  availableMedia = { portrait: null, projects: {} },
}: {
  availableMedia?: StudioShellMedia;
}) {
  const workRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const labRef = useRef<HTMLElement>(null);

  const [sceneReady, setSceneReady] = useState(false);
  const [skipPreloader, setSkipPreloader] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [introChapter, setIntroChapter] = useState<"assembly" | "liftoff" | "flyby" | "orbit">("assembly");
  const [intermissionVariant, setIntermissionVariant] = useState<"sitcom" | "mythology">("sitcom");
  const [chapter, setChapter] = useState<ChapterLabel>("Launch");
  const [surface, setSurface] = useState<"void" | "paper">("void");

  const [gravityOn, setGravityOn] = useState(false);
  const [xrayToggled, setXrayToggled] = useState(false);
  const [xrayHeld, setXrayHeld] = useState(false);
  const [recruiterMode, setRecruiterMode] = useState(false);
  const [muted, setMuted] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askInitialQuery, setAskInitialQuery] = useState("");
  const [contactOpen, setContactOpen] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const xrayActive = xrayToggled || xrayHeld;

  useEffect(() => {
    setMuted(studioAudio.isMuted());
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("scene") === "mythology") {
        setIntermissionVariant("mythology");
      }
      const hash = window.location.hash;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (hash === "#work" || hash === "#studio" || hash === "#about" || hash === "#lab" || reduced) {
        setSkipPreloader(true);
        setPreloaderDone(true);
      }
    }
  }, []);

  useEffect(() => {
    if (recruiterMode) return;
    if (typeof window === "undefined") return;
    // Keep native compositor touch scrolling on phones/tablets; smooth wheel inertia on desktop only
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(hover: none)").matches;
    if (reduced || isTouchDevice) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.095,
      wheelMultiplier: 0.85,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [recruiterMode]);

  const navigateChapter = useCallback((target: "work" | "about" | "lab" | "reentry" | "top") => {
    if (target === "top") {
      setRecruiterMode(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setRecruiterMode(false);
    setTimeout(() => {
      const el =
        target === "work"
          ? workRef.current
          : target === "about"
          ? aboutRef.current
          : target === "lab"
          ? labRef.current
          : document.getElementById("reentry");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }, []);

  useEffect(() => {
    if (recruiterMode) {
      setSurface("paper");
      setChapter("Plain");
      return;
    }

    const updateChrome = () => {
      const vh = window.innerHeight || 900;
      const workTop = workRef.current?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const interTop = document.getElementById("intermission")?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const aboutTop = aboutRef.current?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const labTop = labRef.current?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const reentryTop = document.getElementById("reentry")?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;

      if (reentryTop <= vh * 0.45) {
        setSurface("void");
        setChapter("Return");
      } else if (labTop <= vh * 0.45) {
        setSurface("void");
        setChapter("Lab");
      } else if (aboutTop <= vh * 0.52) {
        setSurface("paper");
        setChapter("About");
      } else if (interTop <= vh * 0.35) {
        setSurface("void");
        setChapter("Break");
      } else if (workTop <= vh * 0.35) {
        setSurface("paper");
        setChapter("Work");
      } else {
        setSurface("void");
        setChapter(
          introChapter === "assembly" || introChapter === "liftoff"
            ? "Launch"
            : "Orbit"
        );
      }
    };

    updateChrome();
    window.addEventListener("scroll", updateChrome, { passive: true });
    window.addEventListener("resize", updateChrome);
    return () => {
      window.removeEventListener("scroll", updateChrome);
      window.removeEventListener("resize", updateChrome);
    };
  }, [recruiterMode, introChapter]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const h = window.location.hash;
    if (h === "#work" || h === "#studio") {
      workRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (h === "#about") {
      aboutRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (h === "#lab") {
      labRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, []);

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handlePreloaderComplete = useCallback(() => setPreloaderDone(true), []);

  const handleToggleGravity = useCallback(() => {
    setGravityOn((prev) => {
      const next = !prev;
      studioAudio.playGravityToggle(next);
      return next;
    });
  }, []);

  const handleToggleXRay = useCallback(() => {
    setXrayToggled((prev) => {
      const next = !prev;
      studioAudio.playXRayToggle(next);
      return next;
    });
  }, []);

  const handleJumpToArtifact = useCallback((artifactId: string) => {
    setRecruiterMode(false);
    setHighlightedId(artifactId);
    studioAudio.playPing();
    if (artifactId === "artifact-archive") {
      setTimeout(() => document.getElementById("archive")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } else {
      setTimeout(() => labRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
    setTimeout(() => setHighlightedId(null), 2600);
  }, []);

  const handleToggleRecruiter = useCallback(() => {
    studioAudio.playClick();
    setRecruiterMode((prev) => {
      const next = !prev;
      if (next) window.scrollTo({ top: 0, behavior: "auto" });
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        studioAudio.playClick();
        setAskInitialQuery("");
        setAskOpen((prev) => !prev);
        return;
      }

      if (e.key === "Escape") {
        setAskOpen(false);
        setContactOpen(false);
        setXrayHeld(false);
        return;
      }

      if (!isTyping && !recruiterMode && chapter === "Lab" && e.key.toLowerCase() === "x" && !e.repeat) {
        setXrayHeld(true);
        studioAudio.playXRayToggle(true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "x") setXrayHeld(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [recruiterMode, chapter]);

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F2EC] flex flex-col">
      {!recruiterMode && !preloaderDone && (
        <OdometerPreloader
          sceneReady={sceneReady}
          skip={skipPreloader}
          onComplete={handlePreloaderComplete}
        />
      )}

      <TopBar
        chapter={chapter}
        surface={surface}
        recruiterMode={recruiterMode}
        muted={muted}
        intermissionVariant={intermissionVariant}
        onToggleIntermissionVariant={() =>
          setIntermissionVariant((prev) => (prev === "sitcom" ? "mythology" : "sitcom"))
        }
        onToggleMute={() => setMuted(studioAudio.toggleMute())}
        onToggleRecruiterMode={handleToggleRecruiter}
        onOpenAsk={() => {
          studioAudio.playClick();
          setAskInitialQuery("");
          setAskOpen(true);
        }}
        onOpenContact={() => {
          studioAudio.playClick();
          setContactOpen(true);
        }}
        onNavigateChapter={navigateChapter}
      />

      {recruiterMode ? (
        <RecruiterMode
          onOpenContact={() => setContactOpen(true)}
          onExitPlainMode={() => {
            setRecruiterMode(false);
            setTimeout(() => navigateChapter("work"), 40);
          }}
        />
      ) : (
        <>
          {/* PROLOGUE & ACT I–II: Assembly -> Liftoff -> Textured Earth -> Orbit -> Glass Shatter */}
          <AstronautIntro
            onReady={handleSceneReady}
            onSkipToWork={() => navigateChapter("work")}
            onChapterChange={setIntroChapter}
          />

          {/* Selected Work (Warm Archival Paper #F2F1EC) */}
          <main
            id="work"
            ref={workRef}
            className="relative z-10 isolate bg-[#F2F1EC] text-[#141413] pt-28 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-12">
              <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#141413]/10 pb-10">
                <div className="max-w-3xl">
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5B5954]">
                    Selected work
                  </div>
                  <h2 className="mt-3 text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[0.98]">
                    Four systems built for <span className="font-serif italic font-normal">real</span> work.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-[#5B5954]">
                  Each project lists the operational problem, the backend structure underneath, and what is currently shipped or tested.
                </p>
              </section>

              <section className="grid grid-cols-1 gap-5 md:grid-cols-12">
                {PROJECTS.map((project, idx) => {
                  const spanClass =
                    idx === 0 || idx === 3 ? "md:col-span-7" : "md:col-span-5";
                  return (
                    <article
                      key={project.slug}
                      className={`group min-w-0 ${spanClass} rounded-[18px] border border-[#141413]/10 bg-[#FAF9F5] p-5 sm:p-8 flex flex-col justify-between shadow-[0_4px_10px_rgba(20,20,19,0.03)] hover:border-[#141413]/30 transition-colors overflow-hidden`}
                    >
                      <div className="min-w-0 space-y-5">
                        <EditorialMediaSlot
                          src={availableMedia.projects[project.slug] ?? null}
                          alt={`${project.title} interface`}
                          slotLabel={project.expectedMediaPath}
                          aspectClass={idx === 0 || idx === 3 ? "aspect-[16/8.5]" : "aspect-[16/10]"}
                          tone="paper"
                        />

                        <div>
                          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#5B5954]">
                            <span>{project.category}</span>
                            <span>{project.status}</span>
                          </div>
                          <h3 className="mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#141413]">
                            {project.title}
                          </h3>

                          <dl className="mt-4 space-y-3 text-sm leading-relaxed">
                            <div>
                              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B5954]">
                                Problem
                              </dt>
                              <dd className="mt-0.5 text-[#141413]/85">{project.friction}</dd>
                            </div>
                            <div>
                              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B5954]">
                                Approach
                              </dt>
                              <dd className="mt-0.5 text-[#5B5954]">{project.system}</dd>
                            </div>
                            <div>
                              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B5954]">
                                Status
                              </dt>
                              <dd className="mt-0.5 font-medium text-[#141413]">{project.proof}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413]/10 pt-5">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[#141413]/10 bg-[#F2F1EC] px-2.5 py-0.5 font-mono text-[10px] text-[#141413]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-4 py-1.5 font-sans text-xs font-medium text-[#F4F2EC] hover:bg-[#141413]/85 transition-colors"
                            >
                              {project.liveLabel ?? "Open Portal"} <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <Link
                            href={`/work/${project.slug}`}
                            className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-[#141413]/18 bg-[#FAF9F5] px-4 py-1.5 font-sans text-xs font-medium"
                          >
                            Notes <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            </div>
          </main>

          {/* Archive (#F2F1EC) */}
          <section
            id="archive"
            aria-label="Earlier experiments and archive"
            className="bg-[#F2F1EC] text-[#141413] pb-24 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-8 border-t border-[#141413]/10 pt-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5B5954]">
                    Earlier experiments · @{OWNER.secondaryGithubHandle}
                  </div>
                  <h2 className="mt-2 text-2xl sm:text-4xl font-medium tracking-[-0.03em]">
                    Security ML, vision &amp; offline mobile
                  </h2>
                </div>
                <a
                  href={OWNER.secondaryGithubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-light inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#141413]/15 bg-[#FAF9F5] px-4 py-2 font-mono text-[11px]"
                >
                  github.com/{OWNER.secondaryGithubHandle} <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {ARCHIVE_PROJECTS.map((item) => (
                  <article
                    key={item.id}
                    className={`min-w-0 rounded-[18px] border bg-[#FAF9F5] p-5 sm:p-7 flex flex-col justify-between shadow-[0_4px_10px_rgba(20,20,19,0.03)] hover:border-[#141413]/30 transition-colors overflow-hidden ${
                      highlightedId === "artifact-archive"
                        ? "border-[#141413] ring-2 ring-[#141413]/20"
                        : "border-[#141413]/10"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B5954]">
                        <span>{item.category}</span>
                        <span>@{item.handle}</span>
                      </div>
                      <h3 className="mt-3 text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#141413]">
                        {item.title}
                      </h3>

                      <dl className="mt-4 space-y-2.5 text-xs sm:text-sm leading-relaxed">
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B5954]">
                            Problem
                          </dt>
                          <dd className="mt-0.5 text-[#141413]/85">{item.problem}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B5954]">
                            Approach
                          </dt>
                          <dd className="mt-0.5 text-[#5B5954]">{item.approach}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5B5954]">
                            README note
                          </dt>
                          <dd className="mt-0.5 font-medium text-[#141413]">{item.outcome}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-[#141413]/10 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {item.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-[#141413]/10 bg-[#F2F1EC] px-2.5 py-0.5 font-mono text-[10px] text-[#141413]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={item.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-[#141413]/18 bg-[#FAF9F5] px-3.5 py-1.5 font-sans text-xs font-medium"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                        {item.demoUrl && (
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#141413] px-3.5 py-1.5 font-sans text-xs font-medium text-[#F4F2EC] hover:bg-[#141413]/85 transition-colors"
                          >
                            {item.demoLabel ?? "Live Demo"} <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Switchable Intermission */}
          {intermissionVariant === "mythology" ? (
            <CosmicVahanaIntermission onSkip={() => navigateChapter("about")} />
          ) : (
            <SatiricalIntermission onSkip={() => navigateChapter("about")} />
          )}

          {/* About (#F2F1EC) */}
          <section
            id="about"
            ref={aboutRef}
            className="relative z-10 isolate bg-[#F2F1EC] text-[#141413] pt-24 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-14">
              <div className="grid gap-10 lg:grid-cols-12 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5B5954]">
                    About
                  </div>
                  <h2 className="text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[0.98]">
                    How I <span className="font-serif italic font-normal">approach</span> the work.
                  </h2>
                  <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#5B5954]">
                    {OWNER.bio}
                  </p>

                  <div className="space-y-4 pt-2 border-t border-[#141413]/10">
                    {OWNER.craftTimeline.map((item) => (
                      <div key={item.step} className="grid sm:grid-cols-12 gap-2 pt-3">
                        <div className="sm:col-span-1 font-mono text-xs text-[#5B5954]">
                          {item.step}
                        </div>
                        <div className="sm:col-span-4 font-medium text-sm text-[#141413]">
                          {item.title}
                        </div>
                        <p className="sm:col-span-7 text-xs sm:text-sm leading-relaxed text-[#5B5954]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col gap-4 lg:items-end">
                  <div className="w-full max-w-[400px]">
                    <EditorialMediaSlot
                      src={availableMedia.portrait}
                      alt={OWNER.name}
                      slotLabel={OWNER.expectedPortraitPath}
                      aspectClass="aspect-[4/3]"
                      tone="paper"
                    />
                  </div>
                  <div className="rounded-[20px] bg-[#0A0A0B] p-5 sm:p-6 flex items-center justify-center w-full max-w-[400px]">
                    <PeekBioCard />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-16 overflow-hidden border-y border-[#141413]/10 py-4 -mx-5 sm:-mx-8">
              <div className="craft-marquee font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-[#5B5954]">
                {[...OWNER.craftMarquee, ...OWNER.craftMarquee].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="mx-6 inline-flex items-center gap-6 whitespace-nowrap">
                    <span>{item}</span>
                    <span className="text-[#141413]/25">·</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Soft paper -> warm charcoal luminance seam */}
          <div
            aria-hidden="true"
            className="h-24 w-full bg-gradient-to-b from-[#F2F1EC] to-[#0A0A0B]"
          />

          {/* Interactive Lab (#0A0A0B) */}
          <section
            id="lab"
            ref={labRef}
            className="relative z-10 isolate bg-[#0A0A0B] text-[#F4F2EC] pt-14 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A9891]">
                    Lab
                  </div>
                  <h2 className="mt-2 text-3xl sm:text-5xl font-medium tracking-[-0.03em]">
                    Zero-gravity <span className="font-serif italic font-normal">desk</span>
                  </h2>
                  <p className="mt-2 text-sm text-[#9A9891]">
                    <span className="hidden md:inline">
                      Drag cards around, turn on <span className="font-mono text-[#F4F2EC]">Gravity</span>, or hold{" "}
                      <kbd className="rounded border border-[#F4F2EC]/25 px-1.5 py-0.5 font-mono text-[10px]">X</kbd>{" "}
                      to inspect schemas.
                    </span>
                    <span className="md:hidden">
                      Live GitHub pulse, Desk Stamps, and searchable notes below.
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      studioAudio.playClick();
                      setAskInitialQuery("");
                      setAskOpen(true);
                    }}
                    className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/22 bg-[#121214] px-4 py-2 font-sans text-xs font-medium cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5" /> Search notes ⌘K
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleGravity}
                    className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-sans text-xs font-medium transition-colors cursor-pointer ${
                      gravityOn
                        ? "border-[#F4F2EC] bg-[#F4F2EC] text-[#141413]"
                        : "border-[#F4F2EC]/22 bg-[#121214] text-[#F4F2EC] hover:border-[#F4F2EC]"
                    }`}
                  >
                    <Magnet className="h-3.5 w-3.5" />
                    Gravity: {gravityOn ? "On" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleXRay}
                    className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-sans text-xs font-medium transition-colors cursor-pointer ${
                      xrayActive
                        ? "border-[#F4F2EC] bg-[#F4F2EC] text-[#141413]"
                        : "border-[#F4F2EC]/22 bg-[#121214] text-[#F4F2EC] hover:border-[#F4F2EC]"
                    }`}
                  >
                    <ScanEye className="h-3.5 w-3.5" />
                    X-Ray: {xrayActive ? "On" : "Hold X"}
                  </button>
                </div>
              </div>

              <GravityCanvas
                gravityOn={gravityOn}
                xrayActive={xrayActive}
                highlightedId={highlightedId}
                onOpenContact={() => setContactOpen(true)}
              />
            </div>
          </section>

          {/* EPILOGUE: Boarding Capsule -> Fiery Re-Entry -> Parachute Sway -> Touchdown */}
          <ReentryEpilogue
            onOpenContact={() => setContactOpen(true)}
            onReplayTop={() => navigateChapter("top")}
          />
        </>
      )}

      <AskAshuModal
        open={askOpen}
        initialQuery={askInitialQuery}
        onClose={() => setAskOpen(false)}
        onJumpToArtifact={handleJumpToArtifact}
      />

      <ContactDrawer
        open={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}

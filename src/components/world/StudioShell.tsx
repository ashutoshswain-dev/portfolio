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

export function StudioShell() {
  const workRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const labRef = useRef<HTMLElement>(null);

  const [sceneReady, setSceneReady] = useState(false);
  const [skipPreloader, setSkipPreloader] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [introChapter, setIntroChapter] = useState<"assembly" | "liftoff" | "flyby" | "orbit">("assembly");
  const [intermissionVariant, setIntermissionVariant] = useState<"sitcom" | "mythology">("sitcom");
  const [chapter, setChapter] = useState<ChapterLabel>("00 ASSEMBLY");
  const [surface, setSurface] = useState<"void" | "alabaster">("void");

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
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let scrollMult = 0.85;
    let targetMult = 0.85;
    let targetLerp = 0.08;

    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 1,
      smoothWheel: true,
      virtualScroll: (data) => {
        data.deltaY *= scrollMult;
        return true;
      },
    });
    let rafId = 0;
    const raf = (time: number) => {
      // Gently dampen wheel velocity only while actively inside the sticky comic intermission
      const intermission = document.getElementById("intermission");
      if (intermission) {
        const rect = intermission.getBoundingClientRect();
        const inside = rect.top <= 40 && rect.bottom >= window.innerHeight - 40;
        targetMult = inside ? 0.42 : 0.85;
        targetLerp = inside ? 0.055 : 0.08;
      } else {
        targetMult = 0.85;
        targetLerp = 0.08;
      }
      scrollMult += (targetMult - scrollMult) * 0.14;
      lenis.options.lerp += (targetLerp - lenis.options.lerp) * 0.14;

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
      setSurface("alabaster");
      setChapter("PLAIN MODE");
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
        setChapter("06 TOUCHDOWN");
      } else if (labTop <= vh * 0.45) {
        setSurface("void");
        setChapter("05 LAB");
      } else if (aboutTop <= vh * 0.52) {
        setSurface("alabaster");
        setChapter("04 ABOUT");
      } else if (interTop <= vh * 0.35) {
        setSurface("void");
        setChapter("INTERMISSION");
      } else if (workTop <= vh * 0.35) {
        setSurface("alabaster");
        setChapter("03 WORK");
      } else {
        setSurface("void");
        setChapter(
          introChapter === "assembly"
            ? "00 ASSEMBLY"
            : introChapter === "liftoff"
            ? "01 LIFTOFF"
            : introChapter === "flyby"
            ? "01.5 FLYBY"
            : "02 ORBIT"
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

      if (!isTyping && !recruiterMode && chapter === "05 LAB" && e.key.toLowerCase() === "x" && !e.repeat) {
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
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] flex flex-col">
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

          {/* CHAPTER 03: Selected Work (3-Beat Engineering Stories on #F0F1FA) */}
          <main
            id="work"
            ref={workRef}
            className="relative z-10 isolate bg-[#F0F1FA] text-[#0A0A0B] pt-28 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-12">
              <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-black/10 pb-10">
                <div className="max-w-3xl">
                  <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#5A5F6E]">
                    + Chapter 03 // Selected Work
                  </div>
                  <h2 className="mt-3 text-4xl sm:text-6xl font-semibold tracking-[-0.04em] leading-[0.98]">
                    Four systems built for real production workflows.
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-[#5A5F6E]">
                  Every project follows the same rhythm: the real operational friction, the system architecture that resolves it, and verifiable proof.
                </p>
              </section>

              <section className="grid gap-5 md:grid-cols-12">
                {PROJECTS.map((project, idx) => {
                  const spanClass =
                    idx === 0 || idx === 3 ? "md:col-span-7" : "md:col-span-5";
                  return (
                    <article
                      key={project.slug}
                      className={`group ${spanClass} rounded-[20px] border border-black/10 bg-[#FFFFFF] p-7 sm:p-9 flex flex-col justify-between shadow-[0_6px_10px_rgba(0,0,0,0.04)] hover:border-black/35 transition-all`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#5A5F6E]">
                          <span>
                            {project.code} / {project.category}
                          </span>
                          <span>{project.status}</span>
                        </div>
                        <h3 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0B]">
                          {project.title}
                        </h3>

                        {/* 3-Beat Story Rhythm: The Friction -> The System -> Proof */}
                        <dl className="mt-5 space-y-3 text-sm leading-relaxed">
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                              01 · The Friction
                            </dt>
                            <dd className="mt-0.5 text-[#0A0A0B]/80">{project.friction}</dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                              02 · The System
                            </dt>
                            <dd className="mt-0.5 text-[#5A5F6E]">{project.system}</dd>
                          </div>
                          <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                              03 · Proof
                            </dt>
                            <dd className="mt-0.5 font-medium text-[#0A0A0B]">{project.proof}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                        <div className="flex flex-wrap gap-1.5">
                          {project.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-black/10 bg-[#F0F1FA] px-2.5 py-0.5 font-mono text-[10px] text-[#0A0A0B]"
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
                              className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0B] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-black/80 transition-colors"
                            >
                              {project.liveLabel ?? "Live Portal"} <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          <Link
                            href={`/work/${project.slug}`}
                            className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-black/18 bg-[#FFFFFF] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
                          >
                            Dossier <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            </div>
          </main>

          {/* R&D & SELECTED ARCHIVE (#F0F1FA — Curated builds from @ASHU00ASHU) */}
          <section
            id="archive"
            aria-label="R&D and Selected Archive"
            className="bg-[#F0F1FA] text-[#0A0A0B] pb-24 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-8 border-t border-black/10 pt-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#5A5F6E]">
                    + R&amp;D &amp; Selected Archive · @{OWNER.secondaryGithubHandle}
                  </div>
                  <h2 className="mt-2 text-2xl sm:text-4xl font-semibold tracking-[-0.03em]">
                    Security ML, Deep Learning &amp; Offline Systems
                  </h2>
                </div>
                <a
                  href={OWNER.secondaryGithubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-light inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/16 bg-[#FFFFFF] px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em]"
                >
                  github.com/{OWNER.secondaryGithubHandle} <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {ARCHIVE_PROJECTS.map((item) => (
                  <article
                    key={item.id}
                    className={`rounded-[20px] border bg-[#FFFFFF] p-6 sm:p-7 flex flex-col justify-between shadow-[0_6px_10px_rgba(0,0,0,0.04)] hover:border-black/35 transition-all ${
                      highlightedId === "artifact-archive"
                        ? "border-[#0A0A0B] ring-2 ring-black/20"
                        : "border-black/10"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#5A5F6E]">
                        <span>{item.code} / {item.category}</span>
                        <span>@{item.handle}</span>
                      </div>
                      <h3 className="mt-3 text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#0A0A0B]">
                        {item.title}
                      </h3>

                      <dl className="mt-4 space-y-2.5 text-xs sm:text-sm leading-relaxed">
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                            Problem
                          </dt>
                          <dd className="mt-0.5 text-[#0A0A0B]/80">{item.problem}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                            Approach
                          </dt>
                          <dd className="mt-0.5 text-[#5A5F6E]">{item.approach}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                            README Evidence
                          </dt>
                          <dd className="mt-0.5 font-medium text-[#0A0A0B]">{item.outcome}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-black/10 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {item.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-black/10 bg-[#F0F1FA] px-2.5 py-0.5 font-mono text-[10px] text-[#0A0A0B]"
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
                          className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-black/18 bg-[#FFFFFF] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                        {item.demoUrl && (
                          <a
                            href={item.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0B] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-black/80 transition-colors"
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

          {/* SWITCHABLE INTERMISSION: 01 Sitcom (default) OR 02 Celestial Race (?scene=mythology) */}
          {intermissionVariant === "mythology" ? (
            <CosmicVahanaIntermission onSkip={() => navigateChapter("about")} />
          ) : (
            <SatiricalIntermission onSkip={() => navigateChapter("about")} />
          )}

          {/* CHAPTER 04: About Me & How I Build (#F0F1FA) */}
          <section
            id="about"
            ref={aboutRef}
            className="relative z-10 isolate bg-[#F0F1FA] text-[#0A0A0B] pt-24 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-14">
              <div className="grid gap-10 lg:grid-cols-12 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#5A5F6E]">
                    + Chapter 04 // About Me &amp; How I Build
                  </div>
                  <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.04em] leading-[0.98]">
                    The engineer behind the suit.
                  </h2>
                  <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#5A5F6E]">
                    {OWNER.bio}
                  </p>

                  {/* 3-Step Narrative Timeline */}
                  <div className="space-y-4 pt-2 border-t border-black/10">
                    {OWNER.craftTimeline.map((item) => (
                      <div key={item.step} className="grid sm:grid-cols-12 gap-2 pt-3">
                        <div className="sm:col-span-1 font-mono text-xs text-[#5A5F6E]">
                          {item.step}
                        </div>
                        <div className="sm:col-span-4 font-semibold text-sm text-[#0A0A0B]">
                          {item.title}
                        </div>
                        <p className="sm:col-span-7 text-xs sm:text-sm leading-relaxed text-[#5A5F6E]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 flex lg:justify-end">
                  <div className="rounded-[24px] bg-[#000000] p-6 sm:p-8 flex items-center justify-center w-full max-w-[410px]">
                    <PeekBioCard />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-16 overflow-hidden border-y border-black/10 py-4 -mx-5 sm:-mx-8">
              <div className="craft-marquee font-mono text-xs sm:text-sm uppercase tracking-[0.26em] text-[#5A5F6E]">
                {[...OWNER.craftMarquee, ...OWNER.craftMarquee].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="mx-6 inline-flex items-center gap-6 whitespace-nowrap">
                    <span>{item}</span>
                    <span className="text-[#0A0A0B]/30">·</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* CHAPTER 05: Interactive Lab (#000000 Obsidian) */}
          <section
            id="lab"
            ref={labRef}
            className="relative z-10 isolate bg-[#000000] text-[#FFFFFF] pt-24 pb-20 px-5 sm:px-8"
          >
            <div className="mx-auto max-w-[1440px] space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8E93A2]">
                    + Chapter 05 // Interactive Lab
                  </div>
                  <h2 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">
                    Zero-Gravity Studio Desk
                  </h2>
                  <p className="mt-2 text-sm text-[#8E93A2]">
                    <span className="hidden md:inline">
                      Drag &amp; throw artifacts, flip <span className="font-mono text-[#FFFFFF]">GRAVITY</span>, or hold{" "}
                      <kbd className="rounded border border-white/25 px-1.5 py-0.5 font-mono text-[10px]">X</kbd>{" "}
                      for the silver-white blueprint X-Ray lens.
                    </span>
                    <span className="md:hidden">
                      Live GitHub pulse, Desk Stamps, and Ask Ashu retrieval below.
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
                    className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/24 bg-[#0D0E12] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5" /> Ask Ashu ⌘K
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleGravity}
                    className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                      gravityOn
                        ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]"
                        : "border-white/24 bg-[#0D0E12] text-[#FFFFFF] hover:border-white"
                    }`}
                  >
                    <Magnet className="h-3.5 w-3.5" />
                    Gravity: {gravityOn ? "ON" : "OFF"}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleXRay}
                    className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                      xrayActive
                        ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]"
                        : "border-white/24 bg-[#0D0E12] text-[#FFFFFF] hover:border-white"
                    }`}
                  >
                    <ScanEye className="h-3.5 w-3.5" />
                    X-Ray: {xrayActive ? "ON" : "HOLD X"}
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

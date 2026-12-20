"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { OWNER } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

const AstronautScene = dynamic(() => import("./AstronautScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#000000]" />,
});

interface AstronautIntroProps {
  onReady: () => void;
  onSkipToWork: () => void;
  onChapterChange: (chapter: "assembly" | "liftoff" | "flyby" | "orbit") => void;
}

export function AstronautIntro({
  onReady,
  onSkipToWork,
  onChapterChange,
}: AstronautIntroProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const dragThrustRef = useRef({ x: 0, y: 0 });
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const chapterRef = useRef<"assembly" | "liftoff" | "flyby" | "orbit">("assembly");
  const lockMarks = useRef({ s2: false, s3: false, flyby: false });
  const prefersReducedMotion = useReducedMotion();

  const [inView, setInView] = useState(true);
  const [holding, setHolding] = useState(false);
  const [altKm, setAltKm] = useState(0);
  const [pct, setPct] = useState(0);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) {
        setWebglSupported(false);
        onReady();
      }
    } catch {
      setWebglSupported(false);
      onReady();
    }
  }, [onReady]);

  // Pause WebGL render loop cleanly when scrolled far away
  useEffect(() => {
    const el = runwayRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "120% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) onReady();
  }, [prefersReducedMotion, onReady]);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.0004,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const p = Math.max(0, Math.min(1, latest));
    progressRef.current = p;
    setPct(Math.round(p * 100));
    setAltKm(p < 0.14 ? 0 : Math.min(100, Math.round(((p - 0.14) / 0.28) * 1000) / 10));

    if (p > 0.07 && !lockMarks.current.s2) {
      lockMarks.current.s2 = true;
      studioAudio.playWeldClunk();
    } else if (p < 0.03) {
      lockMarks.current.s2 = false;
    }

    if (p > 0.12 && !lockMarks.current.s3) {
      lockMarks.current.s3 = true;
      studioAudio.playWeldClunk();
    } else if (p < 0.08) {
      lockMarks.current.s3 = false;
    }

    // Doppler whoosh right at closest overhead pass (t ≈ 0.46 -> p ≈ 0.447)
    if (p > 0.44 && !lockMarks.current.flyby) {
      lockMarks.current.flyby = true;
      studioAudio.playShuttleFlyby();
    } else if (p < 0.34) {
      lockMarks.current.flyby = false;
    }

    const nextChapter: "assembly" | "liftoff" | "flyby" | "orbit" =
      p < 0.13 ? "assembly" : p < 0.35 ? "liftoff" : p < 0.56 ? "flyby" : "orbit";
    if (nextChapter !== chapterRef.current) {
      chapterRef.current = nextChapter;
      onChapterChange(nextChapter);
    }
  });

  // Story beats (820vh)
  const beat0Opacity = useTransform(smoothProgress, [0, 0.08, 0.13], [1, 1, 0]);
  const beat1Opacity = useTransform(smoothProgress, [0.14, 0.19, 0.25, 0.3], [0, 1, 1, 0]);
  const beat2Opacity = useTransform(smoothProgress, [0.27, 0.31, 0.34, 0.365], [0, 1, 1, 0]);
  const beatFlybyOpacity = useTransform(smoothProgress, [0.355, 0.39, 0.525, 0.56], [0, 1, 1, 0]);
  const beat3Opacity = useTransform(smoothProgress, [0.57, 0.62, 0.81, 0.87], [0, 1, 1, 0]);
  const flashOpacity = useTransform(smoothProgress, [0.89, 0.99], [0, 1]);

  const startSlowTime = useCallback((e: React.PointerEvent) => {
    holdingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    setHolding(true);
    studioAudio.setTimeDilationHum(true);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!holdingRef.current || !lastPointerRef.current) return;
    dragThrustRef.current.x += ((e.clientX - lastPointerRef.current.x) / Math.max(1, window.innerWidth)) * 8;
    dragThrustRef.current.y -= ((e.clientY - lastPointerRef.current.y) / Math.max(1, window.innerHeight)) * 8;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const stopSlowTime = useCallback(() => {
    holdingRef.current = false;
    lastPointerRef.current = null;
    setHolding(false);
    studioAudio.setTimeDilationHum(false);
  }, []);

  useEffect(() => () => studioAudio.setTimeDilationHum(false), []);

  if (prefersReducedMotion || !webglSupported) {
    return (
      <section className="relative w-full bg-[#000000] text-[#FFFFFF] pt-28 pb-16 px-6 sm:px-10">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-[11px] tracking-[0.22em] text-[#8E93A2] uppercase">
              PROLOGUE // {OWNER.coordinates} · {OWNER.location}
            </div>
            <h1 className="mt-3 text-4xl sm:text-6xl font-semibold tracking-tight leading-[0.96]">
              Great systems aren&apos;t magic.
            </h1>
            <p className="mt-3 max-w-xl text-base text-[#8E93A2]">
              I&apos;m {OWNER.name} — engineering full-stack platforms &amp; retrieval AI from Bhubaneswar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              studioAudio.playClick();
              onSkipToWork();
            }}
            className="mono-pill-dark inline-flex shrink-0 items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white cursor-pointer"
          >
            Enter Work <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      aria-label="Rocket assembly, launch, and deep-space orbit introduction"
      className="relative w-full h-[820vh] bg-[#000000] text-[#FFFFFF]"
    >
      <div
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#000000] select-none cursor-grab active:cursor-grabbing"
        onPointerDown={startSlowTime}
        onPointerMove={handlePointerMove}
        onPointerUp={stopSlowTime}
        onPointerLeave={stopSlowTime}
        onPointerCancel={stopSlowTime}
      >
        <div className="absolute inset-0">
          <AstronautScene
            progressRef={progressRef}
            holdingRef={holdingRef}
            dragThrustRef={dragThrustRef}
            inView={inView}
            onReady={onReady}
          />
        </div>

        {/* Monochrome Telemetry Rail */}
        <div className="pointer-events-none absolute inset-x-5 sm:inset-x-10 top-20 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#8E93A2]">
          <span className="inline-flex items-center gap-2">
            <span className="text-[#FFFFFF]">+</span>
            <span>
              {pct < 13
                ? "STAGE 01–03 // ASSEMBLY"
                : pct < 35
                ? `ALT ${altKm.toFixed(1)} KM`
                : pct < 56
                ? "ORBITAL FLYBY // SHUTTLE"
                : "ORBIT // 0.00 G"}
            </span>
          </span>
          <span className="tabular-nums">{String(pct).padStart(3, "0")}% +</span>
        </div>

        {/* Beat 0: Prologue Assembly (0-15%) */}
        <motion.div
          style={{ opacity: beat0Opacity }}
          className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 sm:px-12 pt-28 sm:pt-32 pb-6 sm:pb-10"
        >
          <div className="max-w-xs sm:max-w-sm lg:max-w-lg rounded-[16px] sm:rounded-none bg-black/55 sm:bg-transparent backdrop-blur-[2px] sm:backdrop-blur-none p-3 sm:p-0 border border-white/10 sm:border-0">
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#8E93A2]">
              PROLOGUE // ASSEMBLY · {OWNER.coordinates}
            </div>
            <h1 className="mt-2 sm:mt-2.5 text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.04em] leading-[0.98] text-[#FFFFFF]">
              Great systems aren&apos;t magic. They&apos;re assembled piece by piece.
            </h1>
            <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-[#E8ECF5]/80">
              I&apos;m {OWNER.name} — engineering full-stack platforms &amp; retrieval AI from Bhubaneswar.
            </p>
          </div>
          <div className="pl-0 sm:pl-2 pr-32 sm:pr-44 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#FFFFFF]/90">
            <span className="inline-flex items-center gap-2 rounded-full bg-black/65 sm:bg-transparent border border-white/15 sm:border-0 px-3 py-1.5 sm:p-0 backdrop-blur-sm sm:backdrop-blur-none">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              SCROLL TO ASSEMBLE
              <span className="hidden sm:inline">&amp; LAUNCH</span>
            </span>
          </div>
        </motion.div>

        {/* Beat 1: Act I Ignition (15-34%) */}
        <motion.div
          style={{ opacity: beat1Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-24 max-w-md sm:max-w-lg"
        >
          <div className="rounded-[16px] bg-black/55 backdrop-blur-[2px] p-4 border border-white/10 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#FFF4E0]">
              ACT I // IGNITION
            </div>
            <h2 className="text-xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.12]">
              Built for real load, not demos.
            </h2>
            <p className="text-xs sm:text-sm text-[#8E93A2]">
              Commercial GST billing, hybrid retrieval AI, and real-time client ops.
            </p>
          </div>
        </motion.div>

        {/* Beat 2: Orbital Insertion / Earth Curving Below (30-48%) */}
        <motion.div
          style={{ opacity: beat2Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-24 max-w-md sm:max-w-lg"
        >
          <div className="rounded-[16px] bg-black/55 backdrop-blur-[2px] p-4 border border-white/10 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E8ECF5]">
              ACT II // ORBITAL INSERTION
            </div>
            <h2 className="text-xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.12]">
              When the architecture is right, complexity goes weightless.
            </h2>
          </div>
        </motion.div>

        {/* Beat 2.5: Act I.5 Space Shuttle Close-Up Fly-Past (36-53%) */}
        <motion.div
          style={{ opacity: beatFlybyOpacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-24 max-w-md sm:max-w-lg"
        >
          <div className="rounded-[16px] bg-black/55 backdrop-blur-[2px] p-4 border border-white/10 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E8ECF5]">
              ACT I.5 // ORBITAL RENDEZVOUS
            </div>
            <h2 className="text-xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.12]">
              Entering deep orbit.
            </h2>
            <p className="text-xs sm:text-sm text-[#8E93A2]">
              Heavy lift complete — handing off to weightless flight.
            </p>
          </div>
        </motion.div>

        {/* Beat 3: Deep Orbit (54-86%) */}
        <motion.div
          style={{ opacity: beat3Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-24 max-w-md sm:max-w-lg"
        >
          <div className="rounded-[16px] bg-black/55 backdrop-blur-[2px] p-4 border border-white/10 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8E93A2]">
              ACT III // DEEP ORBIT
            </div>
            <h2 className="text-xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.12]">
              Welcome to my orbit.
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E93A2]">
              Move or hold &amp; drag to drift · Hold anywhere to slow time
            </p>
          </div>
        </motion.div>

        {holding && (
          <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 z-30 rounded-full border border-white/35 bg-black/75 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] backdrop-blur-md">
            TIME DILATION: 0.15×
          </div>
        )}

        <motion.div style={{ opacity: flashOpacity }} className="pointer-events-none absolute inset-0 z-20 bg-[#F0F1FA]" />

        <div className="absolute bottom-6 right-5 sm:bottom-8 sm:right-10 z-30" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              studioAudio.playClick();
              onSkipToWork();
            }}
            className="mono-pill-dark inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/70 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] backdrop-blur-md cursor-pointer"
          >
            Skip Story <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

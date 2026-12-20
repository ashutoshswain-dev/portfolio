"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { OWNER } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

const AstronautScene = dynamic(() => import("./AstronautScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#0A0A0B]" />,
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

  // Direct scrollYProgress (Lenis already applies smooth inertia — no double-dampening!)
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const p = Math.max(0, Math.min(1, latest));
    progressRef.current = p;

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

  // Clean story beats synced directly to scroll position
  const beat0Opacity = useTransform(scrollYProgress, [0, 0.085, 0.13], [1, 1, 0]);
  const beat1Opacity = useTransform(scrollYProgress, [0.145, 0.19, 0.25, 0.295], [0, 1, 1, 0]);
  const beat2Opacity = useTransform(scrollYProgress, [0.275, 0.31, 0.34, 0.365], [0, 1, 1, 0]);
  const beatFlybyOpacity = useTransform(scrollYProgress, [0.36, 0.4, 0.52, 0.555], [0, 1, 1, 0]);
  const beat3Opacity = useTransform(scrollYProgress, [0.58, 0.63, 0.81, 0.87], [0, 1, 1, 0]);
  // Soft warm luminance handoff into archival paper (#F2F1EC)
  const flashOpacity = useTransform(scrollYProgress, [0.87, 0.99], [0, 1]);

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
      <section className="relative w-full bg-[#0A0A0B] text-[#F4F2EC] pt-28 pb-16 px-6 sm:px-10">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="font-sans text-xs text-[#9A9891]">
              {OWNER.location}
            </div>
            <h1 className="mt-3 text-4xl sm:text-6xl font-medium tracking-[-0.035em] leading-[0.98]">
              Built a <span className="font-serif italic font-normal">piece</span> at a time.
            </h1>
            <p className="mt-3 max-w-lg text-base text-[#9A9891]">
              {OWNER.name}. Full-stack and retrieval systems, from Bhubaneswar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              studioAudio.playClick();
              onSkipToWork();
            }}
            className="mono-pill-dark inline-flex shrink-0 items-center gap-2 rounded-full border border-[#F4F2EC]/26 px-5 py-2.5 font-sans text-xs font-medium text-[#F4F2EC] cursor-pointer"
          >
            Selected work <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={runwayRef}
      aria-label="Opening launch and orbit sequence"
      className="relative w-full h-[820vh] bg-[#0A0A0B] text-[#F4F2EC]"
    >
      <div
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0A0A0B] select-none cursor-grab active:cursor-grabbing"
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

        {/* Beat 0: Ground assembly (quiet, zero HUD spam) */}
        <motion.div
          style={{ opacity: beat0Opacity }}
          className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 sm:px-12 pt-28 sm:pt-32 pb-6 sm:pb-10"
        >
          <div className="max-w-xs sm:max-w-sm lg:max-w-lg rounded-[14px] sm:rounded-none bg-[#0A0A0B]/88 sm:bg-transparent p-3.5 sm:p-0 border border-[#F4F2EC]/12 sm:border-0">
            <p className="font-sans text-xs text-[#9A9891]">
              {OWNER.location}
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.04em] leading-[0.98] text-[#F4F2EC]">
              Built a <span className="font-serif italic font-normal">piece</span> at a time.
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-[#F4F2EC]/78">
              {OWNER.name}. Full-stack and retrieval systems.
            </p>
          </div>
          <div className="pl-0 sm:pl-1 pr-32 sm:pr-44 font-sans text-xs text-[#F4F2EC]/80">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0B]/65 sm:bg-transparent border border-[#F4F2EC]/14 sm:border-0 px-3 py-1.5 sm:p-0">
              <ArrowDown className="h-3.5 w-3.5" />
              Scroll to launch
            </span>
          </div>
        </motion.div>

        {/* Beat 1: Liftoff */}
        <motion.div
          style={{ opacity: beat1Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-20 max-w-sm sm:max-w-md"
        >
          <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#F4F2EC]">
            Under real load.
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#9A9891]">
            Billing ledgers, cited retrieval, and client ops.
          </p>
        </motion.div>

        {/* Beat 2: Past Earth */}
        <motion.div
          style={{ opacity: beat2Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-20 max-w-sm"
        >
          <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#F4F2EC]">
            Past the noise.
          </h2>
        </motion.div>

        {/* Beat 2.5: Space Shuttle flyby (minimal title only — let the model speak) */}
        <motion.div
          style={{ opacity: beatFlybyOpacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-20"
        >
          <h2 className="font-serif italic text-3xl sm:text-5xl text-[#F4F2EC]/90">
            Discovery.
          </h2>
        </motion.div>

        {/* Beat 3: Deep orbit */}
        <motion.div
          style={{ opacity: beat3Opacity }}
          className="pointer-events-none absolute left-6 sm:left-12 bottom-20 max-w-sm"
        >
          <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.08] text-[#F4F2EC]">
            Still curious.
          </h2>
          <p className="mt-1.5 font-sans text-xs text-[#9A9891]">
            Drag to drift. Hold to slow time.
          </p>
        </motion.div>

        {holding && (
          <div className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 z-30 rounded-full border border-[#F4F2EC]/25 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/80 md:backdrop-blur-md px-4 py-1.5 font-mono text-[11px] text-[#F4F2EC]">
            0.15× speed
          </div>
        )}

        <motion.div style={{ opacity: flashOpacity }} className="pointer-events-none absolute inset-0 z-20 bg-[#F2F1EC]" />

        <div className="absolute bottom-6 right-5 sm:bottom-8 sm:right-10 z-30" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => {
              studioAudio.playClick();
              onSkipToWork();
            }}
            className="mono-pill-dark min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#F4F2EC]/22 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/70 md:backdrop-blur-md px-4 font-sans text-xs font-medium text-[#F4F2EC] cursor-pointer"
          >
            Skip to work <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

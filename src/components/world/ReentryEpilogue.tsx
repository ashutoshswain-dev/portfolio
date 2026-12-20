"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUp, ArrowUpRight, ExternalLink, FileText } from "lucide-react";
import { OWNER } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

interface ReentryEpilogueProps {
  onOpenContact: () => void;
  onReplayTop: () => void;
}

export function ReentryEpilogue({ onOpenContact, onReplayTop }: ReentryEpilogueProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const chuteAudioFired = useRef(false);
  const [pct, setPct] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 56,
    damping: 22,
    mass: 0.45,
    restDelta: 0.0004,
  });

  useMotionValueEvent(smooth, "change", (v) => {
    const p = Math.max(0, Math.min(1, v));
    setPct(Math.round(p * 100));
    if (p > 0.56 && !chuteAudioFired.current) {
      chuteAudioFired.current = true;
      studioAudio.playChuteWhoosh();
    } else if (p < 0.45) {
      chuteAudioFired.current = false;
    }
  });

  useEffect(() => {
    chuteAudioFired.current = false;
  }, []);

  // Scene E1 (0-28%): Astronaut floats over to capsule & tucks inside hatch
  const astroX = useTransform(smooth, [0, 0.22], ["-120px", "105px"]);
  const astroScale = useTransform(smooth, [0, 0.16, 0.26], [1, 0.88, 0.15]);
  const astroOpacity = useTransform(smooth, [0, 0.2, 0.27], [1, 1, 0]);
  const hatchFlash = useTransform(smooth, [0.23, 0.26, 0.3], [0, 0.85, 0]);

  // Solo Capsule (0-56%): visible in orbit & during fiery re-entry, fades when chute deploys
  const capsuleOnlyOpacity = useTransform(smooth, [0, 0.54, 0.58], [1, 1, 0]);
  const capsuleOnlyX = useTransform(smooth, [0, 0.28, 0.55], ["100px", "0px", "0px"]);
  const capsuleOnlyY = useTransform(smooth, [0, 0.28, 0.56], ["-10px", "-10px", "60px"]);
  const capsuleOnlyRotate = useTransform(smooth, [0, 0.28, 0.42, 0.56], [0, 0, -10, 4]);

  // Re-entry Plasma Glow (28-56%)
  const plasmaOpacity = useTransform(smooth, [0.28, 0.38, 0.5, 0.58], [0, 0.95, 0.85, 0]);

  // Parachute + Capsule (56-100%): gentle damped pendulum sway, gracefully dimming behind final CTA
  const chuteOpacity = useTransform(smooth, [0.54, 0.59, 0.82, 0.92], [0, 1, 1, 0.22]);
  const chuteY = useTransform(smooth, [0.55, 0.86, 1], ["-120px", "48px", "64px"]);
  const chuteRotate = useTransform(smooth, [0.55, 0.63, 0.72, 0.8, 0.88, 1], [-8, 9, -6, 4, -2, 0]);
  const chuteScale = useTransform(smooth, [0.55, 0.88], [0.72, 0.84]);

  // Atmospheric backdrop gradient shift
  const skyOpacity = useTransform(smooth, [0.35, 0.85], [0, 1]);

  // Rising curved Earth ground horizon
  const horizonY = useTransform(smooth, [0.56, 0.9], ["110%", "0%"]);

  // Scene labels & final CTA
  const e1Opacity = useTransform(smooth, [0, 0.08, 0.22, 0.29], [1, 1, 1, 0]);
  const e2Opacity = useTransform(smooth, [0.28, 0.35, 0.49, 0.56], [0, 1, 1, 0]);
  const e3Opacity = useTransform(smooth, [0.56, 0.62, 0.78, 0.85], [0, 1, 1, 0]);
  const e4Opacity = useTransform(smooth, [0.84, 0.91, 1], [0, 1, 1]);

  if (reduced) {
    return (
      <footer id="reentry" className="bg-[#000000] text-[#FFFFFF] py-20 px-6 border-t border-white/12">
        <div className="mx-auto max-w-[1440px] space-y-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8E93A2]">
            MISSION COMPLETE // BACK ON SOLID GROUND
          </div>
          <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.04em]">
            Ready to build something real?
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#000000] cursor-pointer"
            >
              Let&apos;s Talk <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onReplayTop}
              className="mono-pill-dark inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] cursor-pointer"
            >
              Replay Story <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <section
      id="reentry"
      ref={ref}
      aria-label="Re-entry epilogue and parachute touchdown"
      className="relative w-full h-[400vh] md:h-[460vh] bg-[#000000] text-[#FFFFFF]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#000000]">
        {/* Atmospheric backdrop gradient shifting from void -> pre-dawn twilight */}
        <motion.div
          style={{ opacity: skyOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "linear-gradient(to bottom, #000000 0%, #090c14 55%, #191d28 100%)",
            }}
          />
        </motion.div>

        {/* Rising Earth Horizon Silhouette */}
        <motion.div
          style={{ y: horizonY }}
          className="pointer-events-none absolute inset-x-[-10%] bottom-[-36%] h-[62%] rounded-[100%] border-t border-white/35 bg-[#0a0c10] shadow-[0_-24px_80px_rgba(232,236,245,0.16)]"
        />

        {/* Telemetry Top Strip */}
        <div className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-20 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#8E93A2]">
          <span className="inline-flex items-center gap-2">
            <span className="text-[#FFFFFF]">+</span>
            <span>
              {pct < 28
                ? "ORBITAL RENDEZVOUS"
                : pct < 56
                ? "RE-ENTRY // PLASMA"
                : pct < 86
                ? "MAIN CHUTE DEPLOYED · 1.00 G"
                : "TOUCHDOWN · BHUBANESWAR"}
            </span>
          </span>
          <span className="tabular-nums">{String(pct).padStart(3, "0")}% +</span>
        </div>

        {/* Center Stage: Boarding -> Re-Entry -> Parachute Descent */}
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Scene E1: Astronaut boarding solo capsule */}
          <motion.div
            style={{ x: astroX, scale: astroScale, opacity: astroOpacity }}
            className="pointer-events-none absolute z-20"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/astronaut-cutout.png"
              alt="Astronaut boarding crew capsule"
              className="h-[220px] sm:h-[280px] w-auto select-none"
              draggable={false}
            />
          </motion.div>

          {/* Solo Crew Capsule + Fiery Plasma Heatshield */}
          <motion.div
            style={{
              opacity: capsuleOnlyOpacity,
              x: capsuleOnlyX,
              y: capsuleOnlyY,
              rotate: capsuleOnlyRotate,
            }}
            className="pointer-events-none absolute z-10 flex flex-col items-center"
          >
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/capsule-only-cutout.png"
                alt="Crew capsule"
                className="h-[190px] sm:h-[235px] w-auto select-none"
                draggable={false}
              />
              {/* Hatch Seal Flash */}
              <motion.div
                style={{ opacity: hatchFlash }}
                className="absolute inset-0 rounded-full bg-[#FFFFFF] blur-2xl"
              />
              {/* Warm-amber & white re-entry plasma arc beneath heatshield */}
              <motion.div
                style={{ opacity: plasmaOpacity }}
                className="absolute -bottom-8 -inset-x-10 h-20 rounded-[100%] bg-gradient-to-t from-transparent via-[#ffd7a1]/80 to-[#FFFFFF] blur-xl"
              />
            </div>
          </motion.div>

          {/* Deployed Parachute + Capsule Gentle Sway */}
          <motion.div
            style={{
              opacity: chuteOpacity,
              y: chuteY,
              rotate: chuteRotate,
              scale: chuteScale,
              transformOrigin: "top center",
            }}
            className="pointer-events-none absolute z-20"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/capsule-parachute-cutout.png"
              alt="Crew capsule descending under parachute"
              className="h-[340px] sm:h-[430px] w-auto select-none"
              draggable={false}
            />
          </motion.div>
        </div>

        {/* Scene Narrative Captions (E1 - E3) */}
        <motion.div
          style={{ opacity: e1Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-md space-y-1.5"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8E93A2]">
            EPILOGUE // SCENE E1
          </div>
          <p className="text-xl sm:text-2xl font-medium tracking-tight">
            Back into the capsule. Preparing de-orbit burn.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: e2Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-md space-y-1.5"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#FFF4E0]">
            EPILOGUE // ATMOSPHERIC RE-ENTRY
          </div>
          <p className="text-xl sm:text-2xl font-medium tracking-tight">
            Built to survive the heat of real traffic.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: e3Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-md space-y-1.5"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E8ECF5]">
            MAIN CHUTE DEPLOYED // 1.00 G RESTORED
          </div>
          <p className="text-xl sm:text-2xl font-medium tracking-tight">
            Slow, deliberate descent back to Bhubaneswar.
          </p>
        </motion.div>

        {/* Scene E4: Touchdown & Monumental Sign-Off CTA (pointer-events gated so invisible buttons never block descent) */}
        <motion.div
          style={{ opacity: e4Opacity }}
          className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#000000] via-[#000000]/96 to-transparent pt-44 pb-8 px-6 sm:px-12 ${
            pct >= 84 ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/15 pb-8">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8E93A2]">
                  MISSION COMPLETE // BACK ON SOLID GROUND
                </div>
                <h2 className="mt-2.5 text-4xl sm:text-6xl font-semibold tracking-[-0.04em] leading-[0.95] text-[#FFFFFF]">
                  Ready to build<br />something real?
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    studioAudio.playClick();
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#000000] hover:bg-[#E8ECF5] transition-colors cursor-pointer"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#000000]" />
                  Let&apos;s Talk
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href={OWNER.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-wider"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={OWNER.secondaryGithubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-wider"
                >
                  R&amp;D GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={OWNER.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-wider"
                >
                  <FileText className="h-3.5 w-3.5" /> Resume
                </a>
                <button
                  type="button"
                  onClick={onReplayTop}
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-3 font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  Replay Story <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
              <span>THAT&apos;S ALL, FOLKS — UNTIL WE SHIP TOGETHER.</span>
              <span className="opacity-70">3D Space Shuttle by V1X (Sketchfab · CC BY-NC-SA)</span>
              <span>© 2026 {OWNER.name} · {OWNER.location}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

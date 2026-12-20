"use client";

import { useCallback, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown, Bug, Package } from "lucide-react";
import { studioAudio } from "@/lib/audio";

const FIELD_NOTES = [
  {
    id: "skeleton",
    label: "SkeletonUtils.clone",
    quip: "Cloned a rigged shuttle with .clone(). Camera spawned inside the cargo bay.",
    x: "14%",
    y: "27%",
  },
  {
    id: "immutable",
    label: "immutable + ?v=2",
    quip: "Cached a 49 MB GLB for one full year. Added ?v=2 in quiet embarrassment.",
    x: "76%",
    y: "23%",
  },
  {
    id: "idempotency",
    label: "Idempotency-Key",
    quip: "Left it off an invoice POST once. One customer paid twice before lunch.",
    x: "14%",
    y: "71%",
  },
  {
    id: "suspense",
    label: "Shared Suspense",
    quip: "One heavy model held the rocket, Earth, and astronaut hostage together.",
    x: "74%",
    y: "72%",
  },
  {
    id: "resend",
    label: "res.error",
    quip: "Assumed Resend throws on reject. It returned an error object instead.",
    x: "48%",
    y: "19%",
  },
] as const;

const ASTRO_QUIPS = [
  "Checked the response headers twice. Still missed immutable.",
  "Wrote regression tests after the duplicate invoice. Once.",
  "The 3D scene works. Please don't open the network tab.",
];

const CAT_QUIPS = [
  "Leave the box shut. The tests pass right now.",
  "Your fallback worked. Nobody noticed.",
  "Read the changelog before bumping the major version.",
];

const DRONE_QUIPS = [
  "Returned HTTP 200. What you do with the empty body is your business.",
  "I cited a method added next year.",
  "Have you tried bumping ?v=2?",
];

const BEAT_STOPS = [
  { id: "01", label: "Scope creep", progress: 0.165 },
  { id: "02", label: "Confident rewrite", progress: 0.39 },
  { id: "03", label: "Catch the bug", progress: 0.6 },
  { id: "04", label: "Notes", progress: 0.74 },
] as const;

interface SatiricalIntermissionProps {
  onSkip: () => void;
}

export function SatiricalIntermission({ onSkip }: SatiricalIntermissionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const anvilFired = useRef(false);

  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [isBeat3Active, setIsBeat3Active] = useState(false);
  const [isBeat4Active, setIsBeat4Active] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [bugCaught, setBugCaught] = useState(false);
  const [bugPos, setBugPos] = useState({ x: 64, y: 54 });

  const [astroQuipIdx, setAstroQuipIdx] = useState<number | null>(null);
  const [catQuipIdx, setCatQuipIdx] = useState<number | null>(null);
  const [droneQuipIdx, setDroneQuipIdx] = useState<number | null>(null);

  // Direct scrollYProgress — zero double-dampening, zero continuous React setState!
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const p = Math.max(0, Math.min(1, v));
    const rounded = Math.round(p * 100);
    if (pctLabelRef.current) {
      pctLabelRef.current.textContent = `${String(rounded).padStart(3, "0")}%`;
    }

    const nextBeat = rounded < 26 ? 0 : rounded < 51 ? 1 : rounded < 69 ? 2 : 3;
    setActiveBeatIdx((prev) => (prev === nextBeat ? prev : nextBeat));
    const nextB3 = rounded >= 51 && rounded <= 69;
    setIsBeat3Active((prev) => (prev === nextB3 ? prev : nextB3));
    const nextB4 = rounded >= 69 && rounded <= 93;
    setIsBeat4Active((prev) => (prev === nextB4 ? prev : nextB4));

    if (p >= 0.45 && p < 0.49 && !anvilFired.current) {
      anvilFired.current = true;
      studioAudio.playAnvilClang();
    } else if (p < 0.39) {
      anvilFired.current = false;
    }
  });

  // Pure GPU-composited aperture fade + ring scale (replaces costly per-frame clip-path repaint!)
  const curtainOpacity = useTransform(scrollYProgress, [0, 0.065, 0.93, 1], [1, 0, 0, 1]);
  const ringScale = useTransform(scrollYProgress, [0, 0.065, 0.93, 1], [0.55, 1, 1, 0.32]);

  // Subtle reversible shake right at the anvil drop (0.445-0.485)
  const stageShakeX = useTransform(
    scrollYProgress,
    [0.445, 0.453, 0.461, 0.469, 0.477, 0.485],
    [0, -7, 7, -5, 3, 0]
  );
  const stageShakeY = useTransform(
    scrollYProgress,
    [0.445, 0.453, 0.461, 0.469, 0.477, 0.485],
    [0, 5, -4, 3, -2, 0]
  );

  // Beat 1 (0.06-0.26): enter -> flat hold -> exit
  const beat1Opacity = useTransform(scrollYProgress, [0.06, 0.1, 0.22, 0.26], [0, 1, 1, 0]);
  const beat1X = useTransform(scrollYProgress, [0.06, 0.1, 0.22, 0.26], [24, 0, 0, -32]);
  const blackHoleRotate = useTransform(scrollYProgress, [0.06, 0.26], [0, 180]);
  const spaghettifyScaleX = useTransform(scrollYProgress, [0.09, 0.22], [1, 1.32]);
  const spaghettifySkew = useTransform(scrollYProgress, [0.09, 0.22], [-4, -18]);
  const spaghettifyX = useTransform(scrollYProgress, [0.09, 0.22], [0, -20]);
  const astroPullRotate = useTransform(scrollYProgress, [0.08, 0.22], [-5, -14]);
  const astroPullX = useTransform(scrollYProgress, [0.08, 0.22], [0, 12]);
  const catCutInOpacity = useTransform(scrollYProgress, [0.1, 0.14, 0.22, 0.26], [0, 1, 1, 0]);
  const catCutInX = useTransform(scrollYProgress, [0.1, 0.14, 0.22, 0.26], [36, 0, 0, 28]);

  // Beat 2 (0.26-0.51): confident rewrite & 49 MB anvil
  const beat2Opacity = useTransform(scrollYProgress, [0.255, 0.295, 0.49, 0.515], [0, 1, 1, 0]);
  const droneTilt = useTransform(scrollYProgress, [0.26, 0.39, 0.51], [-4, 3, -3]);
  const shadowScaleX = useTransform(scrollYProgress, [0.34, 0.42, 0.465], [0.25, 1.1, 1.2]);
  const shadowOpacity = useTransform(scrollYProgress, [0.33, 0.37, 0.47, 0.51], [0, 0.65, 0.8, 0]);
  const beat2AstroX = useTransform(scrollYProgress, [0.26, 0.42, 0.46, 0.51], [0, 0, -135, -160]);
  const beat2AstroRotate = useTransform(scrollYProgress, [0.34, 0.375, 0.42, 0.455], [0, -7, -7, -14]);
  const yikesOpacity = useTransform(scrollYProgress, [0.345, 0.365, 0.415, 0.435], [0, 1, 1, 0]);
  const anvilY = useTransform(scrollYProgress, [0.42, 0.456], ["-165%", "0%"]);
  const anvilOpacity = useTransform(scrollYProgress, [0.414, 0.43, 0.492, 0.51], [0, 1, 1, 0]);
  const clangOpacity = useTransform(scrollYProgress, [0.45, 0.46, 0.494, 0.51], [0, 1, 1, 0]);
  const gravityLineOpacity = useTransform(scrollYProgress, [0.462, 0.475, 0.498, 0.515], [0, 1, 1, 0]);

  // Beat 3 (0.51-0.69): dodging Idempotency bug
  const beat3Opacity = useTransform(scrollYProgress, [0.505, 0.54, 0.665, 0.7], [0, 1, 1, 0]);
  const doormatRotate = useTransform(scrollYProgress, [0.51, 0.6, 0.69], [-3, 1.5, -2]);

  // Beat 4 (0.69-0.93): crisp non-overlapping placards
  const beat4Opacity = useTransform(scrollYProgress, [0.685, 0.715, 0.915, 0.94], [0, 1, 1, 0]);
  const placard1Opacity = useTransform(scrollYProgress, [0.69, 0.7, 0.758, 0.768], [0, 1, 1, 0]);
  const placard2Opacity = useTransform(scrollYProgress, [0.774, 0.784, 0.838, 0.848], [0, 1, 1, 0]);
  const placard3Opacity = useTransform(scrollYProgress, [0.854, 0.864, 0.918, 0.932], [0, 1, 1, 0]);
  const railProgressScale = useTransform(scrollYProgress, [0.06, 0.93], [0, 1]);

  const jumpToBeat = useCallback((progress: number) => {
    const el = sectionRef.current;
    if (!el) return;
    studioAudio.playClick();
    const rect = el.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const travel = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: sectionTop + travel * progress, behavior: "smooth" });
  }, []);

  const handleStageMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      setSpotlight({ x: px, y: py, active: true });

      for (const note of FIELD_NOTES) {
        if (Math.hypot(px - parseFloat(note.x), py - parseFloat(note.y)) < 10.5) {
          setDiscovered((prev) => {
            if (prev.includes(note.id)) return prev;
            studioAudio.playCartoonPop();
            return [...prev, note.id];
          });
        }
      }

      if (isBeat3Active && !bugCaught) {
        const distPx = Math.hypot(
          ((px - bugPos.x) / 100) * rect.width,
          ((py - bugPos.y) / 100) * rect.height
        );
        if (distPx < 92) {
          setBugPos({
            x: 24 + Math.random() * 52,
            y: 34 + Math.random() * 34,
          });
        }
      }
    },
    [bugCaught, bugPos.x, bugPos.y, isBeat3Active]
  );

  const handleCatchBug = useCallback(() => {
    if (bugCaught) return;
    setBugCaught(true);
    studioAudio.playSitcomRimshot();
  }, [bugCaught]);

  if (reduced) {
    return (
      <section
        id="intermission"
        className="bg-[#0A0A0B] text-[#F4F2EC] py-16 px-6 border-y border-[#F4F2EC]/12 text-center"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A9891]">
          Debug log
        </div>
        <p className="mt-3 text-xl sm:text-2xl font-medium">
          Every shortcut asks for rent later. Good systems fail loudly in tests.
        </p>
      </section>
    );
  }

  return (
    <section
      id="intermission"
      ref={sectionRef}
      aria-label="Debug notes intermission"
      className="relative w-full h-[520vh] md:h-[720vh] bg-[#F2F1EC]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#F2F1EC]">
        <motion.div
          style={{ x: stageShakeX, y: stageShakeY }}
          onPointerMove={handleStageMove}
          onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
          className="relative h-full w-full bg-[#0A0A0B] text-[#F4F2EC] overflow-hidden select-none"
        >
          {/* GPU-composited warm paper curtain for iris-in/out */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: curtainOpacity }}
            className="pointer-events-none absolute inset-0 z-40 bg-[#F2F1EC]"
          />
          {/* Quiet concentric rings */}
          <motion.div
            style={{ scale: ringScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="h-[1080px] w-[1080px] rounded-full border border-[#F4F2EC]/6" />
            <div className="absolute h-[780px] w-[780px] rounded-full border border-[#F4F2EC]/8" />
            <div className="absolute h-[500px] w-[500px] rounded-full border border-[#F4F2EC]/11" />
          </motion.div>

          {/* Subtle pointer lamp */}
          {spotlight.active && (
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background: `radial-gradient(circle 160px at ${spotlight.x}% ${spotlight.y}%, rgba(244,242,236,0.09), transparent 72%)`,
              }}
            />
          )}

          {/* Minimal caption */}
          <div className="pointer-events-none absolute inset-x-5 sm:inset-x-10 top-20 flex items-center justify-between font-mono text-[10px] text-[#9A9891]">
            <span>Field notes · real bugs from this build</span>
            <span ref={pctLabelRef} className="hidden sm:inline tabular-nums">000%</span>
          </div>

          {/* 5 Hidden field-note discoveries (quiet dots until revealed) */}
          {FIELD_NOTES.map((note) => {
            const found = discovered.includes(note.id);
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  if (!found) {
                    setDiscovered((prev) => [...prev, note.id]);
                    studioAudio.playCartoonPop();
                  }
                }}
                style={{ left: note.x, top: note.y }}
                className={`hidden md:block absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border px-2.5 py-1.5 text-left max-w-[205px] transition-all cursor-pointer ${
                  found
                    ? "border-[#F4F2EC]/35 bg-[#161619]/95 opacity-100"
                    : "border-[#F4F2EC]/12 bg-[#121214]/45 opacity-25 hover:opacity-80"
                }`}
              >
                <div className="font-mono text-[9px] font-medium text-[#F4F2EC]">
                  {found ? note.label : "·"}
                </div>
                {found && (
                  <div className="mt-0.5 text-[10px] leading-snug text-[#9A9891]">
                    {note.quip}
                  </div>
                )}
              </button>
            );
          })}

          {/* ==================== BEAT 1: Scope creep & dry reviewer ==================== */}
          <motion.div
            style={{ opacity: beat1Opacity, x: beat1X }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col sm:flex-row items-center justify-center gap-6 lg:gap-10 px-6 pb-16 sm:pb-0"
          >
            <div className="relative flex flex-col items-center shrink-0">
              <div className="relative h-40 w-40 sm:h-48 sm:w-48 lg:h-52 lg:w-52 rounded-full border border-[#F4F2EC]/45 bg-[#050506] shadow-[0_0_52px_rgba(244,242,236,0.16)] flex items-center justify-center">
                <motion.div
                  style={{ rotate: blackHoleRotate }}
                  className="absolute -inset-4 rounded-full border border-dashed border-[#F4F2EC]/25"
                />
                <span className="font-sans text-xs text-center text-[#9A9891] px-5 leading-snug">
                  &ldquo;Just one small tweak.&rdquo;
                </span>
              </div>
              <motion.div
                style={{ scaleX: spaghettifyScaleX, skewX: spaghettifySkew, x: spaghettifyX }}
                className="mt-3 flex gap-2 font-mono text-[9px] origin-left text-[#F4F2EC]/85"
              >
                {["ESTIMATE", "FRIDAY", "SLEEP"].map((tag, i) => (
                  <span
                    key={tag}
                    className="rounded border border-[#F4F2EC]/22 bg-[#161619] px-2 py-0.5"
                    style={{ opacity: 1 - i * 0.14 }}
                  >
                    {tag}
                  </span>
                ))}
              </motion.div>
            </div>

            <motion.div
              style={{ rotate: astroPullRotate, x: astroPullX }}
              className="hidden lg:flex items-center gap-3 origin-bottom shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png?v=3"
                alt="Astronaut holding scope crate"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[215px] w-auto"
                draggable={false}
              />
              <div className="rounded-[10px] border border-dashed border-[#F4F2EC]/45 bg-[#161619] px-3 py-4 font-mono text-[10px]">
                <Package className="h-4 w-4 mx-auto mb-1 text-[#9A9891]" />
                SCOPE
              </div>
            </motion.div>

            <motion.div
              style={{ opacity: catCutInOpacity, x: catCutInX }}
              className="shrink-0 rounded-[14px] border border-[#F4F2EC]/22 bg-[#141416] p-3.5 w-[215px] sm:w-[240px] shadow-2xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/space-cat-cutout.png?v=3"
                alt="Space cat holding coffee"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[135px] sm:h-[170px] mx-auto w-auto"
                draggable={false}
              />
              <div className="mt-2.5 border-t border-[#F4F2EC]/12 pt-2">
                <div className="font-sans text-xs font-medium text-[#F4F2EC]">
                  Schrödinger
                </div>
                <div className="text-[10px] leading-snug text-[#9A9891]">
                  Assumes broken until proven.
                </div>
                <div className="mt-2 rounded bg-[#F2F1EC] px-2.5 py-1.5 text-[10px] font-medium text-[#141413]">
                  &ldquo;Third rebuild from an unversioned asset today.&rdquo;
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 2: Confident rewrite & 49 MB anvil ==================== */}
          <motion.div
            style={{ opacity: beat2Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6"
          >
            <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 sm:-translate-y-12">
              <motion.img
                src="/assets/ai-drone-cutout.png?v=3"
                alt="ORACLE-0 astrolabe drone"
                decoding="async"
                loading="lazy"
                style={{ rotate: droneTilt }}
                className="cutout-grounded h-[160px] sm:h-[220px] w-auto"
                draggable={false}
              />
              <div className="max-w-sm space-y-2.5">
                <div className="rounded-[12px] border border-[#F4F2EC]/20 bg-[#161619] p-3.5 text-xs sm:text-sm text-[#F4F2EC]">
                  &ldquo;Rewrote the GLB loader in forty lines. Zero errors.&rdquo;
                </div>
                <div className="rounded-[10px] border border-dashed border-[#F4F2EC]/30 bg-[#0A0A0B]/85 px-3 py-2 font-mono text-[10px] text-[#9A9891]">
                  Status: 200 · Canvas: empty
                </div>
                <motion.div
                  style={{ opacity: gravityLineOpacity }}
                  className="rounded-[10px] bg-[#F2F1EC] px-3 py-1.5 font-sans text-xs font-medium text-[#141413]"
                >
                  &ldquo;Technically, gravity held.&rdquo;
                </motion.div>
              </div>
            </div>

            <div className="mt-4 sm:-translate-y-10 flex flex-wrap items-center justify-center gap-3 font-mono text-[10px] text-[#9A9891]">
              <span>Legacy migration</span>
              <span>·</span>
              <span>Cache TTL: 1 year</span>
            </div>

            <div className="relative mt-4 sm:mt-0 sm:absolute sm:right-[12%] sm:bottom-[14%] flex flex-col items-center">
              <motion.div
                style={{ opacity: yikesOpacity }}
                className="mb-1.5 rounded-[8px] border border-[#141413] bg-[#F2F1EC] px-3 py-1 font-sans text-xs font-medium text-[#141413] shadow-xl"
              >
                Oh.
              </motion.div>

              <div className="relative flex items-center justify-center">
                <motion.img
                  src="/assets/astronaut-cutout.png?v=3"
                  alt="Astronaut stepping aside"
                  decoding="async"
                  loading="lazy"
                  style={{ x: beat2AstroX, rotate: beat2AstroRotate }}
                  className="cutout-grounded relative z-10 h-[115px] sm:h-[155px] w-auto"
                  draggable={false}
                />

                <motion.div
                  style={{ y: anvilY, opacity: anvilOpacity }}
                  className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center"
                >
                  <div className="rounded-[8px] border border-[#F4F2EC]/65 bg-[#161619] px-4 py-3 text-center font-mono shadow-2xl whitespace-nowrap">
                    <div className="text-[10px] font-medium text-[#F4F2EC]">
                      49 MB / Immutable (1 yr)
                    </div>
                    <div className="text-[9px] text-[#9A9891]">Friday 5:59 PM</div>
                  </div>
                </motion.div>

                <motion.div
                  style={{ opacity: clangOpacity }}
                  className="absolute -top-6 z-30 rounded-full border border-[#141413] bg-[#F2F1EC] px-4 py-1.5 font-mono text-xs font-semibold text-[#141413] -rotate-3 shadow-2xl"
                >
                  THUD.
                </motion.div>
              </div>

              <motion.div
                style={{ scaleX: shadowScaleX, opacity: shadowOpacity }}
                className="mt-1 h-3 w-36 rounded-full bg-[#F4F2EC]/20 blur-[2px]"
              />
            </div>
          </motion.div>

          {/* ==================== BEAT 3: Playable bug ==================== */}
          <motion.div
            style={{ opacity: beat3Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 ${
              isBeat3Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <div className="pointer-events-none text-center mb-6">
              <div className="text-2xl sm:text-3xl font-medium tracking-[-0.025em]">
                {bugCaught ? "Acceptable." : "Catch the duplicate invoice."}
              </div>
              <p className="mt-1.5 text-xs text-[#9A9891]">
                Sweep the dark margin for real notes from this build.
              </p>
            </div>

            <motion.div
              style={{ rotate: doormatRotate }}
              className="pointer-events-none rounded-[8px] border border-[#F4F2EC]/30 bg-[#161619] px-7 py-4 font-mono text-xs text-[#F4F2EC]/85"
            >
              Worked locally.
            </motion.div>

            {!bugCaught ? (
              <button
                type="button"
                onClick={handleCatchBug}
                style={{ left: `${bugPos.x}%`, top: `${bugPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border border-[#141413] bg-[#F2F1EC] px-3.5 py-2 font-mono text-[11px] font-medium text-[#141413] shadow-2xl transition-all duration-150 hover:scale-105 cursor-pointer"
              >
                <Bug className="h-3.5 w-3.5" /> No Idempotency-Key
              </button>
            ) : (
              <div className="mt-6 rounded-full border border-[#141413] bg-[#F2F1EC] px-5 py-2 font-mono text-xs font-medium text-[#141413] shadow-2xl">
                Duplicate invoice blocked.
              </div>
            )}
          </motion.div>

          {/* ==================== BEAT 4: Quiet trio & dry placards ==================== */}
          <motion.div
            style={{ opacity: beat4Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-16 ${
              isBeat4Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <div className="flex items-end justify-center gap-2 sm:gap-8">
              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setCatQuipIdx((i) => (i === null ? 0 : (i + 1) % CAT_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {catQuipIdx !== null && (
                  <div className="mb-2 max-w-[175px] rounded-[10px] bg-[#F2F1EC] px-2.5 py-1.5 text-[10px] font-medium text-[#141413] shadow-lg">
                    {CAT_QUIPS[catQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/space-cat-cutout.png?v=3"
                  alt="Schrödinger the space cat"
                  decoding="async"
                  loading="lazy"
                  className="cutout-grounded h-[145px] sm:h-[230px] w-auto group-hover:scale-[1.03] transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-sans text-[10px] text-[#9A9891]">
                  Schrödinger
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setAstroQuipIdx((i) => (i === null ? 0 : (i + 1) % ASTRO_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {astroQuipIdx !== null && (
                  <div className="mb-2 max-w-[185px] rounded-[10px] bg-[#F2F1EC] px-2.5 py-1.5 text-[10px] font-medium text-[#141413] shadow-lg">
                    {ASTRO_QUIPS[astroQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/astronaut-cutout.png?v=3"
                  alt="Astronaut"
                  decoding="async"
                  loading="lazy"
                  className="cutout-grounded h-[185px] sm:h-[280px] w-auto group-hover:scale-[1.03] transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-sans text-[10px] text-[#F4F2EC]">
                  Ashu
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setDroneQuipIdx((i) => (i === null ? 0 : (i + 1) % DRONE_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              >
                {droneQuipIdx !== null && (
                  <div className="mb-2 max-w-[180px] rounded-[10px] bg-[#F2F1EC] px-2.5 py-1.5 text-[10px] font-medium text-[#141413] shadow-lg">
                    {DRONE_QUIPS[droneQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/ai-drone-cutout.png?v=3"
                  alt="ORACLE-0 drone"
                  decoding="async"
                  loading="lazy"
                  className="cutout-grounded h-[140px] sm:h-[220px] w-auto group-hover:scale-[1.03] transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-sans text-[10px] text-[#9A9891]">
                  Oracle-0
                </span>
              </button>
            </div>

            <div className="pointer-events-none mt-4 flex flex-col items-center">
              <div className="relative grid rounded-[10px] border border-[#F4F2EC]/80 bg-[#F2F1EC] px-5 sm:px-7 py-3 text-center text-[#141413] shadow-2xl w-[90vw] max-w-lg min-h-[50px] items-center">
                <motion.div
                  style={{ opacity: placard1Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Every shortcut asks for rent later.
                </motion.div>
                <motion.div
                  style={{ opacity: placard2Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Good systems fail loudly in tests.
                </motion.div>
                <motion.div
                  style={{ opacity: placard3Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Scroll on. Notes about the build wait <span className="whitespace-nowrap">below. ↓</span>
                </motion.div>
              </div>
              <div className="mt-2 font-sans text-[10px] text-[#9A9891]">
                Tap any figure for a field note
              </div>
            </div>
          </motion.div>

          {/* Quiet 4-beat scrubber */}
          <nav
            aria-label="Intermission chapters"
            className="absolute bottom-7 left-5 sm:bottom-8 sm:left-10 lg:left-1/2 lg:-translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/14 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/70 md:backdrop-blur-md px-3 py-1.5"
          >
            {BEAT_STOPS.map((beat, idx) => {
              const active = idx === activeBeatIdx;
              return (
                <button
                  key={beat.id}
                  type="button"
                  aria-label={beat.label}
                  onClick={() => jumpToBeat(beat.progress)}
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] transition-colors cursor-pointer ${
                    active ? "bg-[#F2F1EC] text-[#141413] font-medium" : "text-[#9A9891] hover:text-[#F4F2EC]"
                  }`}
                >
                  {beat.id}
                </button>
              );
            })}
            <div className="hidden lg:block relative ml-1 h-px w-10 bg-[#F4F2EC]/18 overflow-hidden">
              <motion.div
                style={{ scaleX: railProgressScale, transformOrigin: "left" }}
                className="h-full w-full bg-[#F4F2EC]"
              />
            </div>
          </nav>

          <div className="absolute bottom-6 right-5 sm:bottom-8 sm:right-10 z-30">
            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                onSkip();
              }}
              className="mono-pill-dark min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/20 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/75 md:backdrop-blur-md px-4 font-sans text-xs font-medium text-[#F4F2EC] cursor-pointer"
            >
              Skip <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

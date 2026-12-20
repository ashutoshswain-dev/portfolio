"use client";

import { useCallback, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, Bug, Package } from "lucide-react";
import { studioAudio } from "@/lib/audio";

const COSMIC_ARTIFACTS = [
  {
    id: "dark-matter",
    label: "DARK MATTER (85%)",
    quip: "Scientists still can't explain it. Mostly node_modules.",
    x: "12%",
    y: "26%",
  },
  {
    id: "atlas",
    label: "ATLAS.JS",
    quip: "One unpaid volunteer holding up the entire digital sky.",
    x: "76%",
    y: "22%",
  },
  {
    id: "fermi",
    label: "FERMI PARADOX",
    quip: "Where are all the aliens? Stuck in a meeting that could've been an email.",
    x: "14%",
    y: "72%",
  },
  {
    id: "pandora",
    label: "PANDORA'S REPO",
    quip: "Whatever you do, never run git push --force.",
    x: "74%",
    y: "74%",
  },
  {
    id: "icarus",
    label: "ICARUS_CONFIG.ENV",
    quip: "Flew too close to Production at Temperature 2.0.",
    x: "48%",
    y: "18%",
  },
] as const;

const ASTRO_QUIPS = [
  "Time dilation: 5 minutes in a standup feels like 7 years on Earth.",
  "Have you seen the prod .env?",
  "Still looking for that missing semicolon.",
];

const CAT_QUIPS = [
  "Do not open the box. The tests are passing right now.",
  "I knocked the server off the table. Purely for physics.",
  "Needs more espresso, fewer buzzwords.",
];

const DRONE_QUIPS = [
  "I didn't hallucinate — I merely prophesied an alternate timeline.",
  "Even the Oracle of Delphi had a 12% error rate.",
  "Have you tried turning the universe off and on again?",
];

const BEAT_STOPS = [
  { id: "01", label: "Beat 1: Scope Creep Black Hole", progress: 0.165, min: 0.06, max: 0.26 },
  { id: "02", label: "Beat 2: ORACLE-0 & ACME Anvil", progress: 0.385, min: 0.26, max: 0.51 },
  { id: "03", label: "Beat 3: Playable Quantum Bug", progress: 0.6, min: 0.51, max: 0.69 },
  { id: "04", label: "Beat 4: Ensemble Placards", progress: 0.73, min: 0.69, max: 0.93 },
] as const;

interface SatiricalIntermissionProps {
  onSkip: () => void;
}

export function SatiricalIntermission({ onSkip }: SatiricalIntermissionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const anvilFired = useRef(false);

  const [pct, setPct] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [bugCaught, setBugCaught] = useState(false);
  const [bugPos, setBugPos] = useState({ x: 64, y: 54 });
  const [bugsObserved, setBugsObserved] = useState(0);

  const [astroQuipIdx, setAstroQuipIdx] = useState<number | null>(null);
  const [catQuipIdx, setCatQuipIdx] = useState<number | null>(null);
  const [droneQuipIdx, setDroneQuipIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 48,
    damping: 20,
    mass: 0.55,
    restDelta: 0.0004,
  });

  useMotionValueEvent(smoothProgress, "change", (v) => {
    const p = Math.max(0, Math.min(1, v));
    setPct(Math.round(p * 100));

    // Audio-only cue on anvil impact; all visuals remain 100% scroll-scrubbed
    if (p >= 0.45 && p < 0.49 && !anvilFired.current) {
      anvilFired.current = true;
      studioAudio.playAnvilClang();
    } else if (p < 0.39) {
      anvilFired.current = false;
    }
  });

  // Concentric Looney Tunes Iris-In (0.00-0.065) & Iris-Out (0.93-1.00)
  const irisClip = useTransform(smoothProgress, (v) => {
    if (v < 0.065) {
      const t = Math.max(0, v) / 0.065;
      const eased = t * t * (3 - 2 * t);
      const r = 4 + eased * 146;
      return `circle(${r.toFixed(1)}% at 50% 50%)`;
    }
    if (v > 0.93) {
      const t = Math.min(1, (v - 0.93) / 0.07);
      const eased = t * t * (3 - 2 * t);
      const r = Math.max(0, 150 - eased * 150);
      return `circle(${r.toFixed(1)}% at 50% 50%)`;
    }
    return "circle(150% at 50% 50%)";
  });

  const ringScale = useTransform(smoothProgress, [0, 0.065, 0.93, 1], [0.55, 1, 1, 0.25]);

  // 100% scroll-scrubbed, reversible stage micro-shake at ACME anvil impact (0.445-0.485)
  const stageShakeX = useTransform(
    smoothProgress,
    [0.445, 0.452, 0.458, 0.464, 0.47, 0.476, 0.485],
    [0, -9, 9, -6, 6, -3, 0]
  );
  const stageShakeY = useTransform(
    smoothProgress,
    [0.445, 0.452, 0.458, 0.464, 0.47, 0.476, 0.485],
    [0, 6, -5, 4, -3, 1, 0]
  );

  // ==================== BEAT 1 (0.06-0.26): Scope Creep Black Hole & Schrödinger ====================
  // 0.06-0.11 enter, 0.11-0.22 hold plateau (~890px), 0.22-0.26 slow zip out
  const beat1Opacity = useTransform(smoothProgress, [0.06, 0.11, 0.22, 0.26], [0, 1, 1, 0]);
  const beat1X = useTransform(smoothProgress, [0.06, 0.11, 0.22, 0.26], [28, 0, 0, -40]);
  const blackHoleRotate = useTransform(smoothProgress, [0.06, 0.26], [0, 220]);
  const spaghettifyScaleX = useTransform(smoothProgress, [0.09, 0.22], [1, 1.38]);
  const spaghettifySkew = useTransform(smoothProgress, [0.09, 0.22], [-6, -24]);
  const spaghettifyX = useTransform(smoothProgress, [0.09, 0.22], [0, -24]);
  const astroPullRotate = useTransform(smoothProgress, [0.08, 0.22], [-6, -18]);
  const astroPullX = useTransform(smoothProgress, [0.08, 0.22], [0, 14]);
  const catCutInOpacity = useTransform(smoothProgress, [0.11, 0.15, 0.22, 0.26], [0, 1, 1, 0]);
  const catCutInX = useTransform(smoothProgress, [0.11, 0.15, 0.22, 0.26], [48, 0, 0, 36]);
  const catCutInScale = useTransform(smoothProgress, [0.11, 0.15, 0.22], [0.92, 1, 1.06]);

  // ==================== BEAT 2 (0.26-0.51): ORACLE-0 / Sisyphus & ACME Anvil ====================
  // 0.26-0.35 setup hold, 0.35-0.42 shadow & ...YIKES. hold, 0.42-0.465 zip & slam, 0.465-0.51 settle
  const beat2Opacity = useTransform(smoothProgress, [0.255, 0.3, 0.49, 0.515], [0, 1, 1, 0]);
  const droneFloatY = useTransform(smoothProgress, [0.26, 0.35, 0.45, 0.51], [14, -8, 6, -6]);
  const droneTilt = useTransform(smoothProgress, [0.26, 0.38, 0.51], [-5, 4, -4]);

  // Widening shadow beneath astronaut (0.35-0.42)
  const shadowScaleX = useTransform(smoothProgress, [0.34, 0.42, 0.465], [0.22, 1.15, 1.25]);
  const shadowOpacity = useTransform(smoothProgress, [0.33, 0.37, 0.47, 0.51], [0, 0.72, 0.85, 0]);

  // Astronaut looks up (0.345-0.42), holds "...YIKES." sign, then zips sideways (0.42-0.46)
  const beat2AstroX = useTransform(smoothProgress, [0.26, 0.42, 0.46, 0.51], [0, 0, -140, -170]);
  const beat2AstroSkew = useTransform(smoothProgress, [0.418, 0.44, 0.465], [0, 16, 0]);
  const beat2AstroRotate = useTransform(smoothProgress, [0.34, 0.375, 0.42, 0.455], [0, -8, -8, -18]);
  const yikesOpacity = useTransform(smoothProgress, [0.345, 0.37, 0.415, 0.435], [0, 1, 1, 0]);
  const yikesScale = useTransform(smoothProgress, [0.345, 0.37, 0.415, 0.435], [0.7, 1, 1.02, 0.75]);
  const zipLinesOpacity = useTransform(smoothProgress, [0.42, 0.435, 0.46, 0.475], [0, 1, 0.8, 0]);

  // Anvil slam (0.42-0.458) & CLANG! starburst (0.45-0.505)
  const anvilY = useTransform(smoothProgress, [0.42, 0.458], ["-165%", "0%"]);
  const anvilOpacity = useTransform(smoothProgress, [0.412, 0.43, 0.492, 0.51], [0, 1, 1, 0]);
  const clangOpacity = useTransform(smoothProgress, [0.45, 0.462, 0.495, 0.51], [0, 1, 1, 0]);
  const clangScale = useTransform(smoothProgress, [0.45, 0.465, 0.495], [0.65, 1.08, 1]);
  const gravityLineOpacity = useTransform(smoothProgress, [0.462, 0.478, 0.498, 0.515], [0, 1, 1, 0]);

  // ==================== BEAT 3 (0.51-0.69): Playable Quantum Bug ====================
  const beat3Opacity = useTransform(smoothProgress, [0.505, 0.545, 0.665, 0.7], [0, 1, 1, 0]);
  const doormatRotate = useTransform(smoothProgress, [0.51, 0.6, 0.69], [-4, 1.5, -2.5]);

  // ==================== BEAT 4 (0.69-0.93): Ensemble & 3 Non-Overlapping Dwell Placards ====================
  const beat4Opacity = useTransform(smoothProgress, [0.685, 0.72, 0.915, 0.94], [0, 1, 1, 0]);
  const placard1Opacity = useTransform(smoothProgress, [0.69, 0.71, 0.754, 0.768], [0, 1, 1, 0]);
  const placard2Opacity = useTransform(smoothProgress, [0.774, 0.788, 0.832, 0.846], [0, 1, 1, 0]);
  const placard3Opacity = useTransform(smoothProgress, [0.852, 0.866, 0.916, 0.932], [0, 1, 1, 0]);
  const pullCordY = useTransform(smoothProgress, [0.89, 0.95], ["-36px", "26px"]);

  // Bottom progress rail thumb scale
  const railProgressScale = useTransform(smoothProgress, [0.06, 0.93], [0, 1]);

  const activeBeatIdx =
    pct < 26 ? 0 : pct < 51 ? 1 : pct < 69 ? 2 : 3;

  const isBeat3Active = pct >= 51 && pct <= 69;
  const isBeat4Active = pct >= 69 && pct <= 93;

  const jumpToBeat = useCallback((progress: number) => {
    const el = sectionRef.current;
    if (!el) return;
    studioAudio.playClick();
    const rect = el.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const travel = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + travel * progress,
      behavior: "smooth",
    });
  }, []);

  const handleStageMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
      setSpotlight({ x: px, y: py, active: true });

      // Check proximity to cosmic artifacts
      for (const art of COSMIC_ARTIFACTS) {
        const ax = parseFloat(art.x);
        const ay = parseFloat(art.y);
        if (Math.hypot(px - ax, py - ay) < 11) {
          setDiscovered((prev) => {
            if (prev.includes(art.id)) return prev;
            studioAudio.playCartoonPop();
            return [...prev, art.id];
          });
        }
      }

      // Quantum bug cursor dodge during Beat 3 dwell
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
    setBugsObserved((n) => n + 1);
    studioAudio.playSitcomRimshot();
  }, [bugCaught]);

  if (reduced) {
    return (
      <section
        id="intermission"
        className="bg-[#000000] text-[#F4F4F0] py-16 px-6 border-y border-white/12 text-center"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8E93A2]">
          EPISODE 02 // &ldquo;SCHRÖDINGER&apos;S DEPLOY&rdquo;
        </div>
        <p className="mt-3 text-xl sm:text-2xl font-medium">
          AI promised magic. Mythology warned us. I just engineer systems that actually hold.
        </p>
      </section>
    );
  }

  return (
    <section
      id="intermission"
      ref={sectionRef}
      aria-label="Episode 02 satirical cosmic sitcom intermission"
      className="relative w-full h-[680vh] md:h-[1000vh] bg-[#F0F1FA]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#F0F1FA]">
        {/* Concentric Looney Tunes Monochrome Iris Stage */}
        <motion.div
          style={{ clipPath: irisClip, x: stageShakeX, y: stageShakeY }}
          onPointerMove={handleStageMove}
          onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
          className="relative h-full w-full bg-[#050507] text-[#F4F4F0] overflow-hidden select-none"
        >
          {/* Layered concentric target rings scaled reversibly with iris */}
          <motion.div
            style={{ scale: ringScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="h-[1100px] w-[1100px] rounded-full border border-white/8 bg-[#0b0b0e]/40" />
            <div className="absolute h-[820px] w-[820px] rounded-full border border-white/10 bg-[#141418]/35" />
            <div className="absolute h-[540px] w-[540px] rounded-full border border-white/14 bg-[#26262C]/25" />
          </motion.div>

          {/* Searchlight cursor halo */}
          {spotlight.active && (
            <div
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
              style={{
                background: `radial-gradient(circle 160px at ${spotlight.x}% ${spotlight.y}%, rgba(244,244,240,0.13), transparent 72%)`,
              }}
            />
          )}

          {/* Projection frame & sitcom reel slate (clears fixed TopBar cleanly) */}
          <div className="pointer-events-none absolute inset-x-4 sm:inset-x-7 top-20 bottom-4 sm:bottom-6 rounded-[20px] border border-white/14">
            <span className="absolute -top-2.5 left-4 bg-[#050507] px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#8E93A2]">
              EPISODE 02 // &ldquo;SCHRÖDINGER&apos;S DEPLOY&rdquo;
            </span>
            <span className="hidden sm:inline absolute -top-2.5 right-4 bg-[#050507] px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#F4F4F0]">
              COSMIC ARTIFACTS: {discovered.length} / 5
            </span>
            <span className="absolute -bottom-2.5 left-4 bg-[#050507] px-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
              STARRING: ASHU, SCHRÖDINGER &amp; ORACLE-0
            </span>
            <span className="hidden sm:inline absolute -bottom-2.5 right-4 bg-[#050507] px-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2] tabular-nums">
              REEL {String(pct).padStart(3, "0")}% · BUGS OBSERVED: {bugsObserved}
            </span>
          </div>

          {/* 5 Hidden Spotlight Cosmic Artifacts */}
          {COSMIC_ARTIFACTS.map((art) => {
            const found = discovered.includes(art.id);
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => {
                  if (!found) {
                    setDiscovered((prev) => [...prev, art.id]);
                    studioAudio.playCartoonPop();
                  }
                }}
                style={{ left: art.x, top: art.y }}
                className={`hidden md:block absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-[10px] border px-2.5 py-1.5 text-left max-w-[190px] transition-all cursor-pointer ${
                  found
                    ? "border-white/40 bg-[#1A1B20]/95 opacity-100 scale-100"
                    : "border-white/10 bg-[#0D0E12]/40 opacity-20 hover:opacity-75 scale-95"
                }`}
              >
                <div className="font-mono text-[9px] font-semibold tracking-wider text-[#F4F4F0]">
                  {found ? `★ ${art.label}` : "+ ?"}
                </div>
                {found && (
                  <div className="mt-0.5 text-[9px] leading-snug text-[#8E93A2]">
                    {art.quip}
                  </div>
                )}
              </button>
            );
          })}

          {/* ==================== BEAT 1 (0.07–0.27): Black Hole + Schrödinger Mockumentary ==================== */}
          <motion.div
            style={{ opacity: beat1Opacity, x: beat1X }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col sm:flex-row items-center justify-center gap-6 lg:gap-10 px-6 pb-16 sm:pb-0"
          >
            {/* Scroll-scrubbed Monochrome Black Hole */}
            <div className="relative flex flex-col items-center shrink-0">
              <div className="relative h-40 w-40 sm:h-48 sm:w-48 lg:h-56 lg:w-56 rounded-full border-2 border-white/55 bg-[#000000] shadow-[0_0_64px_rgba(244,244,240,0.28)] flex items-center justify-center">
                <motion.div
                  style={{ rotate: blackHoleRotate }}
                  className="absolute -inset-4 rounded-full border border-dashed border-white/35"
                />
                <span className="font-mono text-[9px] text-center uppercase tracking-[0.18em] text-[#8E93A2] px-4">
                  BLACK HOLE // &ldquo;JUST ONE TINY FEATURE&rdquo;
                </span>
              </div>
              <motion.div
                style={{ scaleX: spaghettifyScaleX, skewX: spaghettifySkew, x: spaghettifyX }}
                className="mt-3 flex gap-2 font-mono text-[9px] origin-left"
              >
                {["DEADLINE", "SLEEP", "WEEKEND"].map((tag, i) => (
                  <span
                    key={tag}
                    className="rounded border border-white/30 bg-[#1A1B20] px-2 py-0.5"
                    style={{ opacity: 1 - i * 0.14 }}
                  >
                    {tag}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Astronaut pulling SCOPE crate */}
            <motion.div
              style={{ rotate: astroPullRotate, x: astroPullX }}
              className="hidden lg:flex items-center gap-3 origin-bottom shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png"
                alt="Ashu pulling scope crate"
                className="h-[220px] w-auto"
                draggable={false}
              />
              <div className="rounded-[10px] border-2 border-dashed border-white/60 bg-[#1A1B20] px-3 py-4 font-mono text-[10px]">
                <Package className="h-5 w-5 mx-auto mb-1" />
                SCOPE
              </div>
            </motion.div>

            {/* Sitcom Mockumentary Whip-Zoom Cat Cut-In (never overlaps Black Hole or Ashu) */}
            <motion.div
              style={{ opacity: catCutInOpacity, x: catCutInX, scale: catCutInScale }}
              className="shrink-0 rounded-[16px] border-2 border-[#F4F4F0] bg-[#141418] p-3 w-[210px] sm:w-[235px] lg:w-[245px] shadow-2xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/space-cat-cutout.png"
                alt="Schrödinger the space cat"
                className="h-[135px] sm:h-[175px] mx-auto w-auto"
                draggable={false}
              />
              <div className="mt-2 border-t border-white/15 pt-2">
                <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#F4F4F0]">
                  SCHRÖDINGER
                </div>
                <div className="text-[9px] leading-snug text-[#C8CDD8]">
                  Chief Skeptic · Simultaneously shipped &amp; broken until a user logs in.
                </div>
                <div className="mt-1.5 rounded bg-[#F4F4F0] px-2 py-1 text-[9px] font-medium text-[#000000]">
                  &ldquo;...That&apos;s the third deadline lost to gravity this week.&rdquo;
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 2 (0.27–0.50): ORACLE-0 Prometheus + ACME Anvil ==================== */}
          <motion.div
            style={{ opacity: beat2Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6"
          >
            {/* ORACLE-0 swooping in */}
            <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 sm:-translate-y-14">
              <motion.img
                src="/assets/ai-drone-cutout.png"
                alt="ORACLE-0 AI astrolabe drone"
                style={{ y: droneFloatY, rotate: droneTilt }}
                className="h-[160px] sm:h-[225px] w-auto"
                draggable={false}
              />
              <div className="max-w-sm space-y-2.5">
                <div className="rounded-[14px] border border-white/30 bg-[#1A1B20] p-3.5 text-xs sm:text-sm text-[#F4F4F0]">
                  &ldquo;Behold! Like Prometheus stealing fire from Olympus, I rewrote the entire universe in 0.4 seconds!&rdquo;
                </div>
                <div className="rounded-[10px] border border-dashed border-white/40 bg-black/80 px-3 py-2 font-mono text-[10px] text-[#E8ECF5]">
                  CONFIDENCE: 99.9% · ACCURACY: 0% (CITED A LIBRARY FROM 2031)
                </div>
                <motion.div
                  style={{ opacity: gravityLineOpacity }}
                  className="rounded-[10px] border border-white/25 bg-[#F4F4F0] px-3 py-1.5 font-mono text-[10px] font-semibold text-[#000000]"
                >
                  ORACLE-0: &ldquo;Technically, gravity worked.&rdquo;
                </motion.div>
              </div>
            </div>

            {/* Subtle background Sisyphus label & Icarus feather */}
            <div className="mt-4 sm:-translate-y-12 flex flex-wrap items-center justify-center gap-4 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
              <span>SISYPHUS: LEGACY REWRITE</span>
              <span>·</span>
              <span>ICARUS // TEMP: 2.0</span>
            </div>

            {/* Astronaut + Widening Shadow + ...YIKES. Sign + Zip Speed Lines */}
            <div className="relative mt-4 sm:mt-0 sm:absolute sm:right-[12%] sm:bottom-[14%] flex flex-col items-center">
              {/* ...YIKES. placard holds clearly across 0.345–0.415 */}
              <motion.div
                style={{ opacity: yikesOpacity, scale: yikesScale }}
                className="mb-1 rounded-[8px] border-2 border-[#000000] bg-[#F4F4F0] px-3 py-1 font-mono text-[10px] font-black tracking-[0.18em] text-[#000000] shadow-xl"
              >
                ...YIKES.
              </motion.div>

              <div className="relative flex items-center justify-center">
                {/* Speed lines when zipping sideways */}
                <motion.div
                  style={{ opacity: zipLinesOpacity }}
                  className="absolute -right-8 flex flex-col gap-1.5"
                >
                  <div className="h-0.5 w-16 bg-white/80" />
                  <div className="h-0.5 w-24 bg-white/60" />
                  <div className="h-0.5 w-12 bg-white/80" />
                </motion.div>

                <motion.img
                  src="/assets/astronaut-cutout.png"
                  alt="Ashu dodging ACME anvil"
                  style={{ x: beat2AstroX, skewX: beat2AstroSkew, rotate: beat2AstroRotate }}
                  className="relative z-10 h-[115px] sm:h-[155px] w-auto"
                  draggable={false}
                />

                {/* Wile E. Coyote ACME Anvil slamming onto the shadow spot */}
                <motion.div
                  style={{ y: anvilY, opacity: anvilOpacity }}
                  className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center"
                >
                  <div className="rounded-[8px] border-2 border-[#F4F4F0] bg-[#1A1B20] px-4 py-3 text-center font-mono shadow-2xl whitespace-nowrap">
                    <div className="text-[10px] font-bold tracking-[0.2em] text-[#F4F4F0]">
                      ACME // 16-TON
                    </div>
                    <div className="text-[9px] text-[#8E93A2]">FRIDAY 5:59 PM DEPLOY</div>
                  </div>
                </motion.div>

                {/* Halftone CLANG! Starburst */}
                <motion.div
                  style={{ opacity: clangOpacity, scale: clangScale }}
                  className="absolute -top-6 z-30 rounded-full border-2 border-[#000000] bg-[#F4F4F0] px-5 py-2 font-mono text-sm font-black tracking-[0.18em] text-[#000000] -rotate-6 shadow-2xl"
                >
                  CLANG!
                </motion.div>
              </div>

              {/* Widening oval shadow directly underneath */}
              <motion.div
                style={{ scaleX: shadowScaleX, opacity: shadowOpacity }}
                className="mt-1 h-3.5 w-36 rounded-full bg-white/25 blur-[2px]"
              />
            </div>
          </motion.div>

          {/* ==================== BEAT 3 (0.50–0.70): Playable Quantum Bug ==================== */}
          <motion.div
            style={{ opacity: beat3Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 ${
              isBeat3Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <div className="pointer-events-none text-center mb-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8E93A2]">
                BEAT 03 // QUANTUM QA
              </div>
              <div className="mt-1 text-xl sm:text-3xl font-medium">
                {bugCaught ? "Acceptable." : "Catch Schrödinger's Quantum Bug!"}
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E93A2]">
                Sweep cursor for hidden cosmic artifacts while you chase it
              </div>
            </div>

            {/* WORKS ON MY MACHINE doormat */}
            <motion.div
              style={{ rotate: doormatRotate }}
              className="pointer-events-none rounded-[8px] border-2 border-white/50 bg-[#1A1B20] px-7 py-4 font-mono text-xs font-semibold tracking-[0.18em]"
            >
              WORKS ON MY MACHINE
            </motion.div>

            {/* Playable Dodging Quantum Bug */}
            {!bugCaught ? (
              <button
                type="button"
                onClick={handleCatchBug}
                style={{ left: `${bugPos.x}%`, top: `${bugPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full border-2 border-[#000000] bg-[#F4F4F0] px-3.5 py-2 font-mono text-xs font-bold text-[#000000] shadow-2xl transition-all duration-150 hover:scale-110 cursor-pointer"
              >
                <Bug className="h-4 w-4" /> [500] QUANTUM BUG
              </button>
            ) : (
              <div className="mt-6 rounded-full border-2 border-[#000000] bg-[#F4F4F0] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#000000] shadow-2xl">
                WAVEFUNCTION COLLAPSED · 62/62 PASS
              </div>
            )}
          </motion.div>

          {/* ==================== BEAT 4 (0.70–0.91): 3-Character Ensemble Sitcom Frame ==================== */}
          <motion.div
            style={{ opacity: beat4Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-16 ${
              isBeat4Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* Hanging cartoon pull-cord */}
            <motion.div
              style={{ y: pullCordY }}
              className="pointer-events-none absolute right-[12%] top-0 flex flex-col items-center"
            >
              <div className="h-24 w-px bg-white/45" />
              <div className="h-3.5 w-3.5 rounded-full bg-[#F4F4F0]" />
            </motion.div>

            {/* Clickable 3-Character Trio */}
            <div className="flex items-end justify-center gap-2 sm:gap-8">
              {/* Schrödinger (Cat) */}
              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setCatQuipIdx((i) => (i === null ? 0 : (i + 1) % CAT_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
                title="Click Schrödinger"
              >
                {catQuipIdx !== null && (
                  <div className="mb-2 max-w-[165px] rounded-[10px] bg-[#F4F4F0] px-2.5 py-1.5 text-[10px] font-medium text-[#000000] shadow-lg">
                    {CAT_QUIPS[catQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/space-cat-cutout.png"
                  alt="Schrödinger the space cat"
                  className="h-[145px] sm:h-[235px] w-auto group-hover:scale-105 transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
                  SCHRÖDINGER
                </span>
              </button>

              {/* Astronaut (Center) */}
              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setAstroQuipIdx((i) => (i === null ? 0 : (i + 1) % ASTRO_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
                title="Click Ashu"
              >
                {astroQuipIdx !== null && (
                  <div className="mb-2 max-w-[180px] rounded-[10px] bg-[#F4F4F0] px-2.5 py-1.5 text-[10px] font-medium text-[#000000] shadow-lg">
                    {ASTRO_QUIPS[astroQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/astronaut-cutout.png"
                  alt="Ashu astronaut"
                  className="h-[190px] sm:h-[290px] w-auto group-hover:scale-105 transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#F4F4F0]">
                  ASHU
                </span>
              </button>

              {/* ORACLE-0 (AI Drone) */}
              <button
                type="button"
                onClick={() => {
                  studioAudio.playCartoonBoing();
                  setDroneQuipIdx((i) => (i === null ? 0 : (i + 1) % DRONE_QUIPS.length));
                }}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
                title="Click ORACLE-0"
              >
                {droneQuipIdx !== null && (
                  <div className="mb-2 max-w-[175px] rounded-[10px] bg-[#F4F4F0] px-2.5 py-1.5 text-[10px] font-medium text-[#000000] shadow-lg">
                    {DRONE_QUIPS[droneQuipIdx]}
                  </div>
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/ai-drone-cutout.png"
                  alt="ORACLE-0 AI drone"
                  className="h-[140px] sm:h-[225px] w-auto group-hover:scale-105 transition-transform"
                  draggable={false}
                />
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
                  ORACLE-0
                </span>
              </button>
            </div>

            {/* Wile E. Coyote Deadpan Handheld Placards (each holds full ~0.07 dwell) */}
            <div className="pointer-events-none mt-4 flex flex-col items-center">
              <div className="h-4 w-2 bg-white/60 -mb-1" />
              <div className="relative grid rounded-[10px] border-2 border-[#F4F4F0] bg-[#F4F4F0] px-5 sm:px-7 py-3 text-center text-[#000000] shadow-2xl w-[90vw] max-w-xl min-h-[52px] items-center">
                <motion.div
                  style={{ opacity: placard1Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em]"
                >
                  AI PROMISED MAGIC. MYTHOLOGY WARNED US.
                </motion.div>
                <motion.div
                  style={{ opacity: placard2Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em]"
                >
                  PHYSICS DEMANDS GRAVITY.
                </motion.div>
                <motion.div
                  style={{ opacity: placard3Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em]"
                >
                  I JUST ENGINEER SYSTEMS THAT ACTUALLY{" "}
                  <span className="whitespace-nowrap">HOLD. ↓</span>
                </motion.div>
              </div>
              <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
                Click any character for a joke
              </div>
            </div>
          </motion.div>

          {/* 4-Beat Monochrome Progress Scrubber (left below lg to guarantee clearance from Skip pill) */}
          <nav
            aria-label="Intermission beat scrubber"
            className="absolute bottom-7 left-5 sm:bottom-8 sm:left-10 lg:left-1/2 lg:-translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/18 bg-black/70 px-3 py-1.5 backdrop-blur-md"
          >
            {BEAT_STOPS.map((beat, idx) => {
              const active = idx === activeBeatIdx;
              return (
                <button
                  key={beat.id}
                  type="button"
                  aria-label={beat.label}
                  onClick={() => jumpToBeat(beat.progress)}
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] transition-colors cursor-pointer ${
                    active
                      ? "bg-[#F4F4F0] text-[#000000] font-bold"
                      : "text-[#8E93A2] hover:text-[#F4F4F0]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? "bg-[#000000]" : "bg-white/35"
                    }`}
                  />
                  <span>{beat.id}</span>
                </button>
              );
            })}
            <div className="hidden lg:block relative ml-1 h-px w-12 bg-white/20 overflow-hidden">
              <motion.div
                style={{ scaleX: railProgressScale, transformOrigin: "left" }}
                className="h-full w-full bg-[#F4F4F0]"
              />
            </div>
          </nav>

          {/* Skip Intermission Pill */}
          <div className="absolute bottom-6 right-5 sm:bottom-8 sm:right-10 z-30">
            <button
              type="button"
              onClick={() => {
                studioAudio.playClick();
                onSkip();
              }}
              className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/75 px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#F4F4F0] backdrop-blur-md cursor-pointer"
            >
              Skip <span className="hidden sm:inline">Intermission</span> <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

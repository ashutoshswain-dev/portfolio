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
import { ArrowDown } from "lucide-react";
import { studioAudio } from "@/lib/audio";

const CELESTIAL_MARKERS = [
  {
    id: "surya",
    label: "SURYA · SAPTA-ASHVA",
    detail: "Seven rays of the solar chariot.",
    x: "16%",
    y: "30%",
  },
  {
    id: "kartikeya",
    label: "KARTIKEYA · MAYURA",
    detail: "Celestial speed across the cosmos.",
    x: "76%",
    y: "28%",
  },
  {
    id: "vishnu",
    label: "VISHNU · GARUDA",
    detail: "Sovereign wings faster than thought.",
    x: "18%",
    y: "70%",
  },
  {
    id: "ganesha",
    label: "GANESHA · MUSHIKA",
    detail: "Unstoppable grace overtaking velocity itself.",
    x: "74%",
    y: "70%",
  },
] as const;

const HUMBLED_QUIPS = [
  "Note to self: stop bragging about sub-50ms API latency.",
  "My radar gun just retired.",
  "Suddenly 62 unit tests feel very small — yet still worth writing.",
];

const VAHANA_STOPS = [
  { id: "01", label: "Beat 1: Surya Dev Chariot", progress: 0.165 },
  { id: "02", label: "Beat 2: Celestial Vahana Race", progress: 0.42 },
  { id: "03", label: "Beat 3: Starlight Explorer", progress: 0.635 },
  { id: "04", label: "Beat 4: Humbled Reset", progress: 0.76 },
] as const;

interface CosmicVahanaIntermissionProps {
  onSkip: () => void;
}

export function CosmicVahanaIntermission({ onSkip }: CosmicVahanaIntermissionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const passFired = useRef({ surya: false, race: false, disbelief: false });

  const [pct, setPct] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [logged, setLogged] = useState<string[]>([]);
  const [quipIdx, setQuipIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 48,
    damping: 20,
    mass: 0.55,
    restDelta: 0.0004,
  });

  useMotionValueEvent(smooth, "change", (v) => {
    const p = Math.max(0, Math.min(1, v));
    setPct(Math.round(p * 100));

    // Audio-only cues; all visuals stay 100% scroll-scrubbed and reversible
    if (p > 0.13 && !passFired.current.surya) {
      passFired.current.surya = true;
      studioAudio.playCelestialPass();
    } else if (p < 0.06) {
      passFired.current.surya = false;
    }

    if (p > 0.36 && !passFired.current.race) {
      passFired.current.race = true;
      studioAudio.playCelestialPass();
    } else if (p < 0.24) {
      passFired.current.race = false;
    }

    if (p > 0.59 && !passFired.current.disbelief) {
      passFired.current.disbelief = true;
      studioAudio.playAwedChime();
    } else if (p < 0.5) {
      passFired.current.disbelief = false;
    }
  });

  // Concentric Obsidian-to-Gold Iris-In (0.00-0.065) & Iris-Out (0.93-1.00)
  const irisClip = useTransform(smooth, (v) => {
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

  const ringScale = useTransform(smooth, [0, 0.065, 0.93, 1], [0.6, 1, 1, 0.28]);

  // 100% scroll-scrubbed, reversible slipstream shake during peak Vahana race pass
  const stageShakeX = useTransform(
    smooth,
    [0.37, 0.39, 0.41, 0.43, 0.45, 0.47],
    [0, -7, 7, -5, 4, 0]
  );
  const stageShakeY = useTransform(
    smooth,
    [0.37, 0.39, 0.41, 0.43, 0.45, 0.47],
    [0, 4, -4, 3, -2, 0]
  );

    // Beat 1 (0.06-0.26): Surya Dev Solar Chariot surging right -> left (clamped tighter on mobile via CSS)
  const beat1Opacity = useTransform(smooth, [0.06, 0.11, 0.22, 0.265], [0, 1, 1, 0]);
  const suryaX = useTransform(smooth, [0.06, 0.26], ["48%", "-18%"]);

  // Beat 2 (0.26-0.55): Layered Vahana Race + Astronaut Blown Backward
  const beat2Opacity = useTransform(smooth, [0.255, 0.295, 0.525, 0.56], [0, 1, 1, 0]);
  const kartikeyaX = useTransform(smooth, [0.26, 0.44], ["105%", "-110%"]);
  const vishnuX = useTransform(smooth, [0.31, 0.49], ["110%", "-115%"]);
  const ganeshaX = useTransform(smooth, [0.37, 0.55], ["115%", "-118%"]);
  const blownX = useTransform(smooth, [0.31, 0.52], ["-6%", "-34%"]);
  const blownRotate = useTransform(smooth, [0.31, 0.52], [0, -34]);

  // Beat 3 (0.55-0.72): Disbelief & Starlight Explorer
  const beat3Opacity = useTransform(smooth, [0.545, 0.585, 0.695, 0.725], [0, 1, 1, 0]);

  // Beat 4 (0.72-0.93): Humbled Fourth-Wall Reset — snappy contiguous non-overlapping flips (zero pale-grey card gap)
  const beat4Opacity = useTransform(smooth, [0.715, 0.745, 0.915, 0.94], [0, 1, 1, 0]);
  const placard1Opacity = useTransform(smooth, [0.72, 0.726, 0.782, 0.788], [0, 1, 1, 0]);
  const placard2Opacity = useTransform(smooth, [0.79, 0.796, 0.854, 0.86], [0, 1, 1, 0]);
  const placard3Opacity = useTransform(smooth, [0.862, 0.868, 0.922, 0.932], [0, 1, 1, 0]);
  const railProgressScale = useTransform(smooth, [0.06, 0.93], [0, 1]);

  const activeBeatIdx = pct < 26 ? 0 : pct < 55 ? 1 : pct < 72 ? 2 : 3;
  const isBeat3Active = pct >= 55 && pct <= 72;
  const isBeat4Active = pct >= 72 && pct <= 93;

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

  const handleMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    setSpotlight({ x: px, y: py, active: true });

    for (const m of CELESTIAL_MARKERS) {
      if (Math.hypot(px - parseFloat(m.x), py - parseFloat(m.y)) < 11) {
        setLogged((prev) => {
          if (prev.includes(m.id)) return prev;
          studioAudio.playAwedChime();
          return [...prev, m.id];
        });
      }
    }
  }, []);

  if (reduced) {
    return (
      <section
        id="intermission"
        className="bg-[#000000] text-[#F4F4F0] py-16 px-6 border-y border-[#E5C886]/25 text-center"
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#E5C886]">
          REEL 02-ALT // &ldquo;THE CELESTIAL RACE&rdquo;
        </div>
        <p className="mt-3 text-xl sm:text-2xl font-medium">
          Humanity spent 60 years reaching orbit. Humbled — back to writing clean code.
        </p>
      </section>
    );
  }

  return (
    <section
      id="intermission"
      ref={sectionRef}
      aria-label="Reel 02-ALT The Celestial Race"
      className="relative w-full h-[680vh] md:h-[960vh] bg-[#F0F1FA]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#F0F1FA]">
        <motion.div
          style={{ clipPath: irisClip, x: stageShakeX, y: stageShakeY }}
          onPointerMove={handleMove}
          onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
          className="relative h-full w-full bg-[#000000] text-[#F4F4F0] overflow-hidden select-none"
        >
          {/* Warm-gold concentric cinema rings scaled reversibly with iris */}
          <motion.div
            style={{ scale: ringScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="h-[1120px] w-[1120px] rounded-full border border-[#E5C886]/10" />
            <div className="absolute h-[820px] w-[820px] rounded-full border border-[#E5C886]/14" />
            <div className="absolute h-[540px] w-[540px] rounded-full border border-[#E8ECF5]/16" />
          </motion.div>

          {/* Warm-gold starlight spotlight cursor */}
          {spotlight.active && (
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background: `radial-gradient(circle 165px at ${spotlight.x}% ${spotlight.y}%, rgba(229,200,134,0.16), transparent 72%)`,
              }}
            />
          )}

          {/* Projection Frame (clears fixed TopBar cleanly) */}
          <div className="pointer-events-none absolute inset-x-4 sm:inset-x-7 top-20 bottom-4 sm:bottom-6 rounded-[20px] border border-[#E5C886]/20">
            <span className="absolute -top-2.5 left-4 bg-[#000000] px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#E5C886]">
              REEL 02-ALT // &ldquo;THE CELESTIAL RACE&rdquo;
            </span>
            <span className="hidden sm:inline absolute -top-2.5 right-4 bg-[#000000] px-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#E8ECF5]">
              CELESTIAL PASSAGES LOGGED: {logged.length} / 4
            </span>
            <span className="absolute -bottom-2.5 left-4 bg-[#000000] px-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2] tabular-nums">
              REEL {String(pct).padStart(3, "0")}%
            </span>
          </div>

          {/* Golden Stardust Speed Wake */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35">
            {[18, 32, 46, 61, 74, 86].map((topPct) => (
              <div
                key={topPct}
                style={{ top: `${topPct}%` }}
                className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#E5C886]/65 to-transparent"
              />
            ))}
          </div>

          {/* ==================== BEAT 1 (0.06–0.26): Surya Dev Solar Chariot ==================== */}
          <motion.div
            style={{ opacity: beat1Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col sm:flex-row items-center justify-center sm:justify-between px-6 sm:px-14 pb-24 sm:pb-0"
          >
            {/* Proud Astronaut + Telemetry Scanner */}
            <div className="relative z-20 flex flex-col items-center sm:items-start gap-2 max-w-[240px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png"
                alt="Ashu astronaut checking telemetry"
                className="h-[190px] sm:h-[300px] w-auto"
                draggable={false}
              />
              <div className="rounded-[10px] border border-[#E5C886]/45 bg-[#0D0E12]/90 px-3 py-2 font-mono text-[9px] sm:text-[10px]">
                <div className="text-[#E8ECF5]">VELOCITY: MACH 25</div>
                <div className="text-[#E5C886]">
                  {pct > 15 ? "ERROR: RELATIVITY EXCEEDED" : "PEAK HUMAN ENGINEERING"}
                </div>
              </div>
            </div>

            {/* Surya Dev Seven-Horse Chariot */}
            <motion.div
              style={{
                x: suryaX,
                maskImage: "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 88%, transparent 100%)",
              }}
              className="mt-4 sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 z-10 w-[300px] sm:w-[700px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-surya-cutout.png"
                alt="Surya Dev on Seven-Horse Solar Chariot"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 2 (0.26–0.55): Full-Throttle Vahana Race ==================== */}
          <motion.div
            style={{ opacity: beat2Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
          >
            {/* Mid-back: Lord Kartikeya on Mayura */}
            <motion.div
              style={{ x: kartikeyaX }}
              className="absolute top-[14%] right-0 w-[310px] sm:w-[490px] z-10 opacity-95"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-kartikeya-cutout.png"
                alt="Lord Kartikeya on Mayura"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            {/* Hero mid: Lord Vishnu on Garuda */}
            <motion.div
              style={{ x: vishnuX }}
              className="absolute top-[28%] right-0 w-[350px] sm:w-[580px] z-20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-vishnu-cutout.png"
                alt="Lord Vishnu on Garuda"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            {/* Foreground crest: Lord Ganesha on leaping armored Mushika */}
            <motion.div
              style={{ x: ganeshaX }}
              className="absolute bottom-[14%] sm:bottom-[10%] right-0 w-[340px] sm:w-[560px] z-30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-ganesha-cutout.png"
                alt="Lord Ganesha on Mushika"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            {/* Comic Payoff: Astronaut Blown Backward in Slipstream */}
            <motion.div
              style={{ x: blownX, rotate: blownRotate }}
              className="absolute left-[6%] sm:left-[12%] bottom-[18%] sm:bottom-[16%] z-40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-blown-cutout.png"
                alt="Astronaut blown backward by celestial slipstream"
                className="h-[195px] sm:h-[310px] w-auto"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 3 (0.55–0.72): Disbelief & Starlight Markers ==================== */}
          <motion.div
            style={{ opacity: beat3Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 ${
              isBeat3Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {CELESTIAL_MARKERS.map((m) => {
              const found = logged.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (!found) {
                      setLogged((prev) => [...prev, m.id]);
                      studioAudio.playAwedChime();
                    }
                  }}
                  style={{ left: m.x, top: m.y }}
                  className={`hidden md:block absolute -translate-x-1/2 -translate-y-1/2 rounded-[12px] border px-3 py-2 text-left max-w-[205px] transition-all cursor-pointer ${
                    found
                      ? "border-[#E5C886]/65 bg-[#0D0E12]/95 opacity-100"
                      : "border-white/15 bg-[#0D0E12]/50 opacity-30 hover:opacity-85"
                  }`}
                >
                  <div className="font-mono text-[9px] font-semibold tracking-wider text-[#E5C886]">
                    {found ? `✦ ${m.label}` : "+ ?"}
                  </div>
                  {found && (
                    <div className="mt-0.5 text-[10px] text-[#E8ECF5]/80">
                      {m.detail}
                    </div>
                  )}
                </button>
              );
            })}

            <div className="pointer-events-none flex flex-col items-center gap-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png"
                alt="Astronaut stunned in disbelief"
                className="h-[220px] sm:h-[290px] w-auto"
                draggable={false}
              />
              <div className="rounded-full border border-[#E5C886]/50 bg-[#0D0E12]/90 px-4 py-1.5 font-mono text-[10px] sm:text-xs tracking-[0.16em] text-[#E5C886]">
                TELEMETRY: BEYOND PHYSICS // RACE STATUS: LAPPED
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
                Sweep cursor or click markers to log all 4 celestial passages
              </p>
            </div>
          </motion.div>

          {/* ==================== BEAT 4 (0.72–0.93): Humbled Fourth-Wall Reset ==================== */}
          <motion.div
            style={{ opacity: beat4Opacity }}
            className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pb-16 ${
              isBeat4Active ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                studioAudio.playAwedChime();
                setQuipIdx((i) => (i === null ? 0 : (i + 1) % HUMBLED_QUIPS.length));
              }}
              className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
              title="Click Ashu"
            >
              {quipIdx !== null && (
                <div className="mb-3 max-w-xs rounded-[12px] border border-[#E5C886]/60 bg-[#0D0E12] px-4 py-2 text-xs text-[#E8ECF5] shadow-xl">
                  &ldquo;{HUMBLED_QUIPS[quipIdx]}&rdquo;
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png"
                alt="Humbled astronaut"
                className="h-[210px] sm:h-[300px] w-auto group-hover:scale-105 transition-transform"
                draggable={false}
              />
            </button>

            <div className="pointer-events-none mt-4 flex flex-col items-center">
              <div className="h-4 w-2 bg-[#E5C886]/70 -mb-1" />
              <div className="relative grid rounded-[10px] border-2 border-[#E5C886] bg-[#F4F4F0] px-5 sm:px-7 py-3 text-center text-[#000000] shadow-2xl w-[90vw] max-w-xl min-h-[58px] items-center">
                <motion.div
                  style={{ opacity: placard1Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#000000]"
                >
                  HUMANITY SPENT 60 YEARS REACHING ORBIT.
                </motion.div>
                <motion.div
                  style={{ opacity: placard2Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#000000]"
                >
                  I JUST GOT LAPPED BY FOUR CELESTIAL VAHANAS BEFORE MY BUILD FINISHED.
                </motion.div>
                <motion.div
                  style={{ opacity: placard3Opacity }}
                  className="col-start-1 row-start-1 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#000000]"
                >
                  HUMBLED. BACK TO WRITING CLEAN{" "}
                  <span className="whitespace-nowrap">CODE. ↓</span>
                </motion.div>
              </div>
              <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#8E93A2]">
                Click astronaut for humbled engineer notes
              </div>
            </div>
          </motion.div>

          {/* 4-Beat Progress Scrubber */}
          <nav
            aria-label="Celestial race beat scrubber"
            className="absolute bottom-7 left-5 sm:bottom-8 sm:left-10 lg:left-1/2 lg:-translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#E5C886]/30 bg-black/75 px-3 py-1.5 backdrop-blur-md"
          >
            {VAHANA_STOPS.map((stop, idx) => {
              const active = idx === activeBeatIdx;
              return (
                <button
                  key={stop.id}
                  type="button"
                  aria-label={stop.label}
                  onClick={() => jumpToBeat(stop.progress)}
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] transition-colors cursor-pointer ${
                    active
                      ? "bg-[#E5C886] text-[#000000] font-bold"
                      : "text-[#8E93A2] hover:text-[#E5C886]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? "bg-[#000000]" : "bg-[#E5C886]/40"
                    }`}
                  />
                  <span>{stop.id}</span>
                </button>
              );
            })}
            <div className="hidden lg:block relative ml-1 h-px w-12 bg-[#E5C886]/25 overflow-hidden">
              <motion.div
                style={{ scaleX: railProgressScale, transformOrigin: "left" }}
                className="h-full w-full bg-[#E5C886]"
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
              className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#E5C886]/45 bg-black/80 px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#F4F4F0] backdrop-blur-md cursor-pointer"
            >
              Skip <span className="hidden sm:inline">Intermission</span> <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

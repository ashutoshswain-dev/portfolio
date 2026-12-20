"use client";

import { useCallback, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { studioAudio } from "@/lib/audio";

const CELESTIAL_MARKERS = [
  {
    id: "surya",
    label: "Surya · Sapta-Ashva",
    detail: "Seven rays of the solar chariot.",
    x: "16%",
    y: "30%",
  },
  {
    id: "kartikeya",
    label: "Kartikeya · Mayura",
    detail: "Swiftness across the cosmos.",
    x: "76%",
    y: "28%",
  },
  {
    id: "vishnu",
    label: "Vishnu · Garuda",
    detail: "Sovereign wings faster than thought.",
    x: "18%",
    y: "70%",
  },
  {
    id: "ganesha",
    label: "Ganesha · Mushika",
    detail: "Quiet grace overtaking speed itself.",
    x: "74%",
    y: "70%",
  },
] as const;

const HUMBLED_NOTES = [
  "Note to self: stop mentioning sub-50ms API latency.",
  "My benchmark script just closed its laptop.",
  "Suddenly 62 unit tests feel very modest. Still worth writing.",
];

const VAHANA_STOPS = [
  { id: "01", label: "Surya Dev chariot", progress: 0.165 },
  { id: "02", label: "Celestial race", progress: 0.42 },
  { id: "03", label: "Passages", progress: 0.635 },
  { id: "04", label: "Reset", progress: 0.76 },
] as const;

interface CosmicVahanaIntermissionProps {
  onSkip: () => void;
}

export function CosmicVahanaIntermission({ onSkip }: CosmicVahanaIntermissionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const passFired = useRef({ surya: false, race: false, disbelief: false });

  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [isBeat3Active, setIsBeat3Active] = useState(false);
  const [isBeat4Active, setIsBeat4Active] = useState(false);
  const [suryaOutpaced, setSuryaOutpaced] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });
  const [logged, setLogged] = useState<string[]>([]);
  const [quipIdx, setQuipIdx] = useState<number | null>(null);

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

    const nextBeat = rounded < 26 ? 0 : rounded < 55 ? 1 : rounded < 72 ? 2 : 3;
    setActiveBeatIdx((prev) => (prev === nextBeat ? prev : nextBeat));
    const nextB3 = rounded >= 55 && rounded <= 72;
    setIsBeat3Active((prev) => (prev === nextB3 ? prev : nextB3));
    const nextB4 = rounded >= 72 && rounded <= 93;
    setIsBeat4Active((prev) => (prev === nextB4 ? prev : nextB4));
    const nextOut = rounded > 15;
    setSuryaOutpaced((prev) => (prev === nextOut ? prev : nextOut));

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

  const curtainOpacity = useTransform(scrollYProgress, [0, 0.065, 0.93, 1], [1, 0, 0, 1]);
  const ringScale = useTransform(scrollYProgress, [0, 0.065, 0.93, 1], [0.62, 1, 1, 0.3]);

  const stageShakeX = useTransform(
    scrollYProgress,
    [0.37, 0.39, 0.41, 0.43, 0.45, 0.47],
    [0, -5, 5, -4, 3, 0]
  );
  const stageShakeY = useTransform(
    scrollYProgress,
    [0.37, 0.39, 0.41, 0.43, 0.45, 0.47],
    [0, 3, -3, 2, -1, 0]
  );

  // Beat 1 (0.06-0.26): Surya Dev Solar Chariot
  const beat1Opacity = useTransform(scrollYProgress, [0.06, 0.1, 0.22, 0.265], [0, 1, 1, 0]);
  const suryaX = useTransform(scrollYProgress, [0.06, 0.26], ["46%", "-18%"]);

  // Beat 2 (0.26-0.55): Layered Vahana passes + astronaut knocked back by slipstream
  const beat2Opacity = useTransform(scrollYProgress, [0.255, 0.295, 0.525, 0.56], [0, 1, 1, 0]);
  const kartikeyaX = useTransform(scrollYProgress, [0.26, 0.44], ["105%", "-110%"]);
  const vishnuX = useTransform(scrollYProgress, [0.31, 0.49], ["110%", "-115%"]);
  const ganeshaX = useTransform(scrollYProgress, [0.37, 0.55], ["115%", "-118%"]);
  const blownX = useTransform(scrollYProgress, [0.31, 0.52], ["-6%", "-34%"]);
  const blownRotate = useTransform(scrollYProgress, [0.31, 0.52], [0, -32]);

  // Beat 3 (0.55-0.72): Quiet pause & celestial markers
  const beat3Opacity = useTransform(scrollYProgress, [0.545, 0.585, 0.695, 0.725], [0, 1, 1, 0]);

  // Beat 4 (0.72-0.93): Contiguous non-overlapping placards
  const beat4Opacity = useTransform(scrollYProgress, [0.715, 0.745, 0.915, 0.94], [0, 1, 1, 0]);
  const placard1Opacity = useTransform(scrollYProgress, [0.72, 0.726, 0.782, 0.788], [0, 1, 1, 0]);
  const placard2Opacity = useTransform(scrollYProgress, [0.79, 0.796, 0.854, 0.86], [0, 1, 1, 0]);
  const placard3Opacity = useTransform(scrollYProgress, [0.862, 0.868, 0.922, 0.932], [0, 1, 1, 0]);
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
        className="bg-[#0A0A0B] text-[#F4F2EC] py-16 px-6 border-y border-[#E5C886]/20 text-center"
      >
        <div className="font-serif italic text-lg text-[#E5C886]">
          The Celestial Race
        </div>
        <p className="mt-2 text-xl sm:text-2xl font-medium">
          Sixty years to reach orbit. Humbled, back to writing clean tests.
        </p>
      </section>
    );
  }

  return (
    <section
      id="intermission"
      ref={sectionRef}
      aria-label="The Celestial Race intermission"
      className="relative w-full h-[520vh] md:h-[720vh] bg-[#F2F1EC]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#F2F1EC]">
        <motion.div
          style={{ x: stageShakeX, y: stageShakeY }}
          onPointerMove={handleMove}
          onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
          className="relative h-full w-full bg-[#0A0A0B] text-[#F4F2EC] overflow-hidden select-none"
        >
          <motion.div
            aria-hidden="true"
            style={{ opacity: curtainOpacity }}
            className="pointer-events-none absolute inset-0 z-40 bg-[#F2F1EC]"
          />
          <motion.div
            style={{ scale: ringScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="h-[1080px] w-[1080px] rounded-full border border-[#E5C886]/10" />
            <div className="absolute h-[800px] w-[800px] rounded-full border border-[#E5C886]/14" />
            <div className="absolute h-[520px] w-[520px] rounded-full border border-[#F4F2EC]/12" />
          </motion.div>

          {spotlight.active && (
            <div
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background: `radial-gradient(circle 165px at ${spotlight.x}% ${spotlight.y}%, rgba(229,200,134,0.12), transparent 72%)`,
              }}
            />
          )}

          {/* Minimal quiet title */}
          <div className="pointer-events-none absolute inset-x-5 sm:inset-x-10 top-20 flex items-center justify-between">
            <span className="font-serif italic text-sm text-[#E5C886]/90">
              The Celestial Race
            </span>
            <span ref={pctLabelRef} className="hidden sm:inline font-mono text-[10px] text-[#9A9891] tabular-nums">
              000%
            </span>
          </div>

          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
            {[22, 42, 62, 80].map((topPct) => (
              <div
                key={topPct}
                style={{ top: `${topPct}%` }}
                className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#E5C886]/60 to-transparent"
              />
            ))}
          </div>

          {/* ==================== BEAT 1: Surya Dev ==================== */}
          <motion.div
            style={{ opacity: beat1Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col sm:flex-row items-center justify-center sm:justify-between px-6 sm:px-14 pb-24 sm:pb-0"
          >
            <div className="relative z-20 flex flex-col items-center sm:items-start gap-2.5 max-w-[220px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png?v=3"
                alt="Astronaut checking speed reading"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[185px] sm:h-[290px] w-auto"
                draggable={false}
              />
              <div className="rounded-[10px] border border-[#E5C886]/40 bg-[#121214]/90 px-3 py-1.5 font-mono text-[10px]">
                <span className="text-[#E5C886]">
                  {suryaOutpaced ? "Outpaced." : "Mach 25"}
                </span>
              </div>
            </div>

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
                src="/assets/vahana-surya-cutout.png?v=3"
                alt="Surya Dev on Seven-Horse Solar Chariot"
                decoding="async"
                loading="lazy"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 2: Vahana Race ==================== */}
          <motion.div
            style={{ opacity: beat2Opacity }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
          >
            <motion.div
              style={{ x: kartikeyaX }}
              className="absolute top-[14%] right-0 w-[310px] sm:w-[490px] z-10 opacity-95"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-kartikeya-cutout.png?v=3"
                alt="Lord Kartikeya on Mayura"
                decoding="async"
                loading="lazy"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            <motion.div
              style={{ x: vishnuX }}
              className="absolute top-[28%] right-0 w-[350px] sm:w-[580px] z-20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-vishnu-cutout.png?v=3"
                alt="Lord Vishnu on Garuda"
                decoding="async"
                loading="lazy"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            <motion.div
              style={{ x: ganeshaX }}
              className="absolute bottom-[14%] sm:bottom-[10%] right-0 w-[340px] sm:w-[560px] z-30"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/vahana-ganesha-cutout.png?v=3"
                alt="Lord Ganesha on Mushika"
                decoding="async"
                loading="lazy"
                className="w-full h-auto"
                draggable={false}
              />
            </motion.div>

            <motion.div
              style={{ x: blownX, rotate: blownRotate }}
              className="absolute left-[6%] sm:left-[12%] bottom-[18%] sm:bottom-[16%] z-40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-blown-cutout.png?v=3"
                alt="Astronaut swept backward by slipstream"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[195px] sm:h-[300px] w-auto"
                draggable={false}
              />
            </motion.div>
          </motion.div>

          {/* ==================== BEAT 3: Quiet pause & markers ==================== */}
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
                  className={`hidden md:block absolute -translate-x-1/2 -translate-y-1/2 rounded-[10px] border px-3 py-2 text-left max-w-[205px] transition-all cursor-pointer ${
                    found
                      ? "border-[#E5C886]/55 bg-[#121214]/95 opacity-100"
                      : "border-[#F4F2EC]/14 bg-[#121214]/45 opacity-30 hover:opacity-80"
                  }`}
                >
                  <div className="font-sans text-[11px] font-medium text-[#E5C886]">
                    {found ? m.label : "·"}
                  </div>
                  {found && (
                    <div className="mt-0.5 text-[10px] text-[#F4F2EC]/78">
                      {m.detail}
                    </div>
                  )}
                </button>
              );
            })}

            <div className="pointer-events-none flex flex-col items-center gap-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png?v=3"
                alt="Astronaut recovering in silence"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[215px] sm:h-[285px] w-auto"
                draggable={false}
              />
              <div className="rounded-full border border-[#E5C886]/40 bg-[#121214]/90 px-4 py-1.5 font-sans text-xs text-[#E5C886]">
                Back to perspective.
              </div>
            </div>
          </motion.div>

          {/* ==================== BEAT 4: Humility placards ==================== */}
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
                setQuipIdx((i) => (i === null ? 0 : (i + 1) % HUMBLED_NOTES.length));
              }}
              className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
            >
              {quipIdx !== null && (
                <div className="mb-3 max-w-xs rounded-[10px] border border-[#E5C886]/50 bg-[#121214] px-4 py-2 text-xs text-[#F4F2EC] shadow-xl">
                  &ldquo;{HUMBLED_NOTES[quipIdx]}&rdquo;
                </div>
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/astronaut-cutout.png?v=3"
                alt="Astronaut"
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[205px] sm:h-[290px] w-auto group-hover:scale-[1.03] transition-transform"
                draggable={false}
              />
            </button>

            <div className="pointer-events-none mt-4 flex flex-col items-center">
              <div className="relative grid rounded-[10px] border border-[#E5C886] bg-[#F2F1EC] px-5 sm:px-7 py-3 text-center text-[#141413] shadow-2xl w-[90vw] max-w-xl min-h-[54px] items-center">
                <motion.div
                  style={{ opacity: placard1Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Sixty years of rocketry to reach orbit.
                </motion.div>
                <motion.div
                  style={{ opacity: placard2Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Lapped before the Next.js build even finished.
                </motion.div>
                <motion.div
                  style={{ opacity: placard3Opacity }}
                  className="col-start-1 row-start-1 font-sans text-xs sm:text-sm font-medium text-[#141413]"
                >
                  Humbled. Back to writing clean <span className="whitespace-nowrap">tests. ↓</span>
                </motion.div>
              </div>
              <div className="mt-2 font-sans text-[10px] text-[#9A9891]">
                Tap figure for a note
              </div>
            </div>
          </motion.div>

          {/* Quiet 4-beat scrubber */}
          <nav
            aria-label="Celestial race beats"
            className="absolute bottom-7 left-5 sm:bottom-8 sm:left-10 lg:left-1/2 lg:-translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border border-[#E5C886]/25 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/70 md:backdrop-blur-md px-3 py-1.5"
          >
            {VAHANA_STOPS.map((stop, idx) => {
              const active = idx === activeBeatIdx;
              return (
                <button
                  key={stop.id}
                  type="button"
                  aria-label={stop.label}
                  onClick={() => jumpToBeat(stop.progress)}
                  className={`inline-flex items-center rounded-full px-1.5 py-0.5 font-mono text-[9px] transition-colors cursor-pointer ${
                    active ? "bg-[#E5C886] text-[#141413] font-medium" : "text-[#9A9891] hover:text-[#E5C886]"
                  }`}
                >
                  {stop.id}
                </button>
              );
            })}
            <div className="hidden lg:block relative ml-1 h-px w-10 bg-[#E5C886]/20 overflow-hidden">
              <motion.div
                style={{ scaleX: railProgressScale, transformOrigin: "left" }}
                className="h-full w-full bg-[#E5C886]"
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
              className="mono-pill-dark min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#E5C886]/38 bg-[#0A0A0B]/92 md:bg-[#0A0A0B]/75 md:backdrop-blur-md px-4 font-sans text-xs font-medium text-[#F4F2EC] cursor-pointer"
            >
              Skip <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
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
  const [e4Interactive, setE4Interactive] = useState(false);

  // Direct scrollYProgress — zero double-dampening, zero continuous React setState!
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const p = Math.max(0, Math.min(1, v));
    const nextInteractive = p >= 0.84;
    setE4Interactive((prev) => (prev === nextInteractive ? prev : nextInteractive));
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

  const astroX = useTransform(scrollYProgress, [0, 0.22], ["-120px", "105px"]);
  const astroScale = useTransform(scrollYProgress, [0, 0.16, 0.26], [1, 0.88, 0.15]);
  const astroOpacity = useTransform(scrollYProgress, [0, 0.2, 0.27], [1, 1, 0]);
  const hatchFlash = useTransform(scrollYProgress, [0.23, 0.26, 0.3], [0, 0.72, 0]);

  const capsuleOnlyOpacity = useTransform(scrollYProgress, [0, 0.54, 0.58], [1, 1, 0]);
  const capsuleOnlyX = useTransform(scrollYProgress, [0, 0.28, 0.55], ["100px", "0px", "0px"]);
  const capsuleOnlyY = useTransform(scrollYProgress, [0, 0.28, 0.56], ["-10px", "-10px", "60px"]);
  const capsuleOnlyRotate = useTransform(scrollYProgress, [0, 0.28, 0.42, 0.56], [0, 0, -9, 3]);

  const plasmaOpacity = useTransform(scrollYProgress, [0.28, 0.38, 0.5, 0.58], [0, 0.85, 0.78, 0]);

  const chuteOpacity = useTransform(scrollYProgress, [0.54, 0.59, 0.82, 0.92], [0, 1, 1, 0.2]);
  const chuteY = useTransform(scrollYProgress, [0.55, 0.86, 1], ["-115px", "48px", "64px"]);
  const chuteRotate = useTransform(scrollYProgress, [0.55, 0.64, 0.73, 0.81, 0.9, 1], [-6, 7, -4, 3, -1, 0]);
  const chuteScale = useTransform(scrollYProgress, [0.55, 0.88], [0.72, 0.84]);

  const skyOpacity = useTransform(scrollYProgress, [0.35, 0.85], [0, 1]);
  const horizonY = useTransform(scrollYProgress, [0.56, 0.9], ["110%", "0%"]);

  const e1Opacity = useTransform(scrollYProgress, [0, 0.08, 0.22, 0.29], [1, 1, 1, 0]);
  const e2Opacity = useTransform(scrollYProgress, [0.28, 0.35, 0.49, 0.56], [0, 1, 1, 0]);
  const e3Opacity = useTransform(scrollYProgress, [0.56, 0.62, 0.78, 0.85], [0, 1, 1, 0]);
  const e4Opacity = useTransform(scrollYProgress, [0.84, 0.9, 1], [0, 1, 1]);

  const colophon = (
    <div className="mt-6 grid gap-3 sm:grid-cols-12 text-xs leading-relaxed text-[#9A9891]">
      <p className="sm:col-span-6">
        Designed and built by {OWNER.name} in {OWNER.location}. Next.js 15, Three.js, Matter.js, PostgreSQL, Redis, and Resend. Last updated December 2026.
      </p>
      <p className="sm:col-span-6 sm:text-right">
        Earth imagery via Three.js / NASA. Space Shuttle model by V1X on Sketchfab (CC BY-NC-SA).
      </p>
    </div>
  );

  if (reduced) {
    return (
      <footer id="reentry" className="bg-[#0A0A0B] text-[#F4F2EC] py-20 px-6 border-t border-[#F4F2EC]/12">
        <div className="mx-auto max-w-[1440px]">
          <div className="border-b border-[#F4F2EC]/12 pb-8 space-y-6">
            <h2 className="text-4xl sm:text-6xl font-medium tracking-[-0.035em] leading-[0.98]">
              Let&apos;s talk about what you&apos;re <span className="font-serif italic font-normal">building</span>.
            </h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-2 rounded-full bg-[#F4F2EC] px-6 py-3 font-sans text-xs font-medium text-[#141413] cursor-pointer"
              >
                Write a brief <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onReplayTop}
                className="mono-pill-dark inline-flex items-center gap-2 rounded-full border border-[#F4F2EC]/22 px-5 py-3 font-sans text-xs cursor-pointer"
              >
                Back to top <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          {colophon}
        </div>
      </footer>
    );
  }

  return (
    <section
      id="reentry"
      ref={ref}
      aria-label="Return descent and footer"
      className="relative w-full h-[380vh] md:h-[440vh] bg-[#0A0A0B] text-[#F4F2EC]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[#0A0A0B]">
        <motion.div style={{ opacity: skyOpacity }} className="pointer-events-none absolute inset-0">
          <div
            className="h-full w-full"
            style={{
              background: "linear-gradient(to bottom, #0A0A0B 0%, #101012 58%, #1A1815 100%)",
            }}
          />
        </motion.div>

        <motion.div
          style={{ y: horizonY }}
          className="pointer-events-none absolute inset-x-[-10%] bottom-[-36%] h-[62%] rounded-[100%] border-t border-[#F4F2EC]/28 bg-[#0E0E10] shadow-[0_-24px_80px_rgba(244,242,236,0.1)]"
        />

        <div className="relative flex h-full w-full items-center justify-center">
          <motion.div
            style={{ x: astroX, scale: astroScale, opacity: astroOpacity }}
            className="pointer-events-none absolute z-20"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/astronaut-cutout.png?v=3"
              alt="Astronaut entering crew capsule"
              decoding="async"
              loading="lazy"
              className="cutout-grounded h-[215px] sm:h-[275px] w-auto select-none"
              draggable={false}
            />
          </motion.div>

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
                decoding="async"
                loading="lazy"
                className="cutout-grounded h-[185px] sm:h-[230px] w-auto select-none"
                draggable={false}
              />
              <motion.div
                style={{ opacity: hatchFlash }}
                className="absolute inset-0 rounded-full bg-[#F4F2EC] blur-2xl"
              />
              <motion.div
                style={{ opacity: plasmaOpacity }}
                className="absolute -bottom-8 -inset-x-10 h-20 rounded-[100%] bg-gradient-to-t from-transparent via-[#E5C886]/75 to-[#F4F2EC] blur-xl"
              />
            </div>
          </motion.div>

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
              src="/assets/capsule-parachute-cutout.png?v=3"
              alt="Crew capsule descending under parachute"
              decoding="async"
              loading="lazy"
              className="cutout-grounded h-[340px] sm:h-[430px] w-auto select-none"
              draggable={false}
            />
          </motion.div>
        </div>

        {/* Quiet minimal captions */}
        <motion.div
          style={{ opacity: e1Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-sm"
        >
          <p className="text-xl sm:text-2xl font-medium tracking-[-0.02em]">
            Coming back down.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: e2Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-sm"
        >
          <p className="text-xl sm:text-2xl font-medium tracking-[-0.02em]">
            Built to hold up under real traffic.
          </p>
        </motion.div>

        <motion.div
          style={{ opacity: e3Opacity }}
          className="pointer-events-none absolute left-6 sm:left-14 bottom-16 max-w-sm"
        >
          <p className="text-xl sm:text-2xl font-medium tracking-[-0.02em]">
            Landing softly in Bhubaneswar.
          </p>
        </motion.div>

        {/* Final CTA & human colophon */}
        <motion.div
          style={{ opacity: e4Opacity }}
          className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/96 to-transparent pt-44 pb-8 px-6 sm:px-12 ${
            e4Interactive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-[#F4F2EC]/14 pb-8">
              <div>
                <h2 className="text-4xl sm:text-6xl font-medium tracking-[-0.035em] leading-[0.98] text-[#F4F2EC]">
                  Let&apos;s talk about what
                  <br />
                  you&apos;re <span className="font-serif italic font-normal">building</span>.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    studioAudio.playClick();
                    onOpenContact();
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F4F2EC] px-6 py-3 font-sans text-xs font-medium text-[#141413] hover:bg-[#E5E2D9] transition-colors cursor-pointer"
                >
                  Write a brief
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href={OWNER.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/22 px-5 py-3 font-sans text-xs font-medium"
                >
                  GitHub <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={OWNER.secondaryGithubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/22 px-5 py-3 font-sans text-xs font-medium"
                >
                  Archive <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={OWNER.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/22 px-5 py-3 font-sans text-xs font-medium"
                >
                  <FileText className="h-3.5 w-3.5" /> Resume
                </a>
                <button
                  type="button"
                  onClick={onReplayTop}
                  className="mono-pill-dark inline-flex items-center gap-1.5 rounded-full border border-[#F4F2EC]/22 px-5 py-3 font-sans text-xs font-medium cursor-pointer"
                >
                  Top <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {colophon}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface OdometerPreloaderProps {
  sceneReady: boolean;
  skip: boolean;
  onComplete: () => void;
}

export function OdometerPreloader({
  sceneReady,
  skip,
  onComplete,
}: OdometerPreloaderProps) {
  const [progress, setProgress] = useState(skip ? 100 : 0);
  const [visible, setVisible] = useState(!skip);

  useEffect(() => {
    if (skip) {
      setVisible(false);
      onComplete();
      return;
    }

    let current = 0;
    let finishTimer = 0;
    const interval = window.setInterval(() => {
      const ceiling = sceneReady ? 100 : 88;
      const step = sceneReady ? 10 : current < 60 ? 6 : 3;
      current = Math.min(ceiling, current + step);
      setProgress(current);

      if (current >= 100) {
        window.clearInterval(interval);
        finishTimer = window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    }, 32);

    const safetyTimer = window.setTimeout(() => {
      setProgress(100);
      setVisible(false);
      onComplete();
    }, 2500);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(finishTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [sceneReady, skip, onComplete]);

  const formatted = String(Math.round(progress)).padStart(3, "0");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#000000] text-[#FFFFFF] p-6 sm:p-10 select-none"
          aria-label="Loading cinematic space experience"
        >
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#8E93A2]">
            <span className="inline-flex items-center gap-3">
              <span className="text-[#FFFFFF]">+</span>
              <span>ASHUTOSH SWAIN</span>
            </span>
            <span className="inline-flex items-center gap-3">
              <span className="hidden sm:inline">20.2961° N · 85.8245° E</span>
              <span className="text-[#FFFFFF]">+</span>
            </span>
          </div>

          <div className="flex flex-col items-center justify-center gap-4">
            <div className="flex items-baseline gap-1 font-mono font-semibold tabular-nums tracking-tighter leading-none text-[clamp(4.5rem,16vw,11rem)] text-[#FFFFFF]">
              <span>{formatted}</span>
              <span className="text-[clamp(1.2rem,3vw,2.2rem)] text-[#8E93A2]">%</span>
            </div>
            <div className="h-px w-48 sm:w-64 bg-white/15 overflow-hidden">
              <motion.div
                className="h-full bg-[#FFFFFF]"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.12 }}
              />
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#8E93A2]">
              {sceneReady ? "INITIALIZING LAUNCH TELEMETRY" : "PREPARING ORBITAL STAGE"}
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#8E93A2]">
            <span className="inline-flex items-center gap-3">
              <span className="text-[#FFFFFF]">+</span>
              <span>EARTH → ORBIT</span>
            </span>
            <span className="inline-flex items-center gap-3">
              <span>FULL-STACK &amp; AI</span>
              <span className="text-[#FFFFFF]">+</span>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

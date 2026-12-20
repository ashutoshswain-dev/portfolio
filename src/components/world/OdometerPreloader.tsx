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
      const step = sceneReady ? 11 : current < 60 ? 6 : 3;
      current = Math.min(ceiling, current + step);
      setProgress(current);

      if (current >= 100) {
        window.clearInterval(interval);
        finishTimer = window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 200);
      }
    }, 30);

    const safetyTimer = window.setTimeout(() => {
      setProgress(100);
      setVisible(false);
      onComplete();
    }, 2400);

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
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0A0A0B] text-[#F4F2EC] p-6 sm:p-10 select-none"
          aria-label="Loading portfolio"
        >
          <div className="flex items-center justify-between font-sans text-xs text-[#9A9891]">
            <span>Ashutosh Swain</span>
            <span>Bhubaneswar</span>
          </div>

          <div className="flex flex-col items-center justify-center gap-4">
            <div className="flex items-baseline gap-1 font-mono font-medium tabular-nums tracking-tighter leading-none text-[clamp(4.5rem,15vw,10rem)] text-[#F4F2EC]">
              <span>{formatted}</span>
              <span className="text-[clamp(1.2rem,3vw,2rem)] text-[#9A9891]">%</span>
            </div>
            <div className="h-px w-44 sm:w-56 bg-[#F4F2EC]/14 overflow-hidden">
              <motion.div
                className="h-full bg-[#F4F2EC]"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.12 }}
              />
            </div>
            <div className="font-sans text-xs text-[#9A9891]">
              Loading scene
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-[#9A9891]">
            <span>Full-stack &amp; retrieval</span>
            <span>2026</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

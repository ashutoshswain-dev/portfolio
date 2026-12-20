"use client";

import { useState } from "react";
import { GripHorizontal, MapPin } from "lucide-react";
import { OWNER } from "@/content/portfolio";

export function PeekBioCard({ className = "" }: { className?: string }) {
  const [revealPct, setRevealPct] = useState(22);

  return (
    <div className={`select-none rounded-[18px] border border-white/14 bg-[#0D0E12] p-4 text-[#FFFFFF] w-full max-w-[330px] ${className}`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#8E93A2]">
          + ID-00 BIO
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#E8ECF5]">
          <MapPin className="h-3 w-3" /> {OWNER.location}
        </span>
      </div>

      <div className="relative mt-3 h-[116px] overflow-hidden rounded-[12px] border border-white/12 bg-[#000000]">
        <div className="p-3.5 text-[12px] leading-relaxed">
          <div className="font-semibold text-[13px] text-[#FFFFFF]">{OWNER.name}</div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#8E93A2] mb-1.5">
            {OWNER.role}
          </div>
          <p className="text-[11px] leading-snug text-[#E8ECF5]/75">
            {OWNER.tagline} Strict schemas, relational invariants, and grounded AI retrieval.
          </p>
        </div>

        <div
          className="absolute inset-y-0 right-0 transition-[width] duration-75 flex flex-col justify-center items-end pr-3 pl-8"
          style={{
            width: `${Math.max(0, 100 - revealPct)}%`,
            background:
              "linear-gradient(to left, #0D0E12 68%, rgba(13,14,18,0.88) 84%, rgba(13,14,18,0) 100%)",
          }}
        >
          {revealPct < 68 && (
            <div className="overflow-hidden whitespace-nowrap text-right font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
              <div className="font-semibold text-[#FFFFFF] text-[9px]">SLIDE MASK</div>
              <div className="text-[9px]">@{OWNER.handle}</div>
            </div>
          )}
        </div>
      </div>

      <div
        className="mt-3 flex items-center gap-2"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <GripHorizontal className="h-3.5 w-3.5 text-[#FFFFFF]/70 shrink-0" />
        <input
          type="range"
          min={8}
          max={100}
          value={revealPct}
          onChange={(e) => setRevealPct(Number(e.target.value))}
          aria-label="Slide reveal mask to read Ashutosh Swain bio"
          className="h-1 w-full cursor-ew-resize appearance-none rounded-full bg-white/15 accent-[#FFFFFF]"
        />
        <span className="w-8 text-right font-mono text-[10px] tabular-nums text-[#8E93A2]">
          {revealPct}%
        </span>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CosmicVahanaIntermission } from "@/components/world/CosmicVahanaIntermission";

export default function IntermissionAltPreviewPage() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#F4F4F0]">
      <div className="fixed left-4 top-4 z-50">
        <Link
          href="/?scene=mythology"
          className="mono-pill-dark inline-flex items-center gap-2 rounded-full border border-[#E5C886]/45 bg-black/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F4F0] backdrop-blur-md"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Full Story
        </Link>
      </div>

      <CosmicVahanaIntermission
        onSkip={() => {
          window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
        }}
      />

      <div className="bg-[#F0F1FA] text-[#0A0A0B] py-20 px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#5A5F6E]">
          END OF REEL 02-ALT PREVIEW
        </p>
        <Link
          href="/?scene=mythology#about"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0A0A0B] px-6 py-3 font-mono text-xs uppercase tracking-wider text-[#FFFFFF]"
        >
          Continue to About Me →
        </Link>
      </div>
    </div>
  );
}

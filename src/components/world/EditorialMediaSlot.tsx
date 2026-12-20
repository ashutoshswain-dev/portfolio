"use client";

interface EditorialMediaSlotProps {
  src?: string | null;
  alt: string;
  slotLabel: string;
  aspectClass?: string;
  tone?: "paper" | "void";
  className?: string;
}

export function EditorialMediaSlot({
  src,
  alt,
  slotLabel,
  aspectClass = "aspect-[16/10]",
  tone = "paper",
  className = "",
}: EditorialMediaSlotProps) {
  if (src) {
    return (
      <div
        className={`relative overflow-hidden rounded-[12px] border ${
          tone === "paper" ? "border-black/10 bg-[#EAE8E0]" : "border-white/12 bg-[#121214]"
        } ${aspectClass} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover object-top"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full min-w-0 overflow-hidden rounded-[12px] border border-dashed ${
        tone === "paper"
          ? "border-black/15 bg-[#EAE8E1]/65 text-[#5B5954]"
          : "border-white/14 bg-[#121214] text-[#9A9891]"
      } ${aspectClass} flex items-end p-3.5 ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          tone === "paper"
            ? "bg-[linear-gradient(135deg,transparent_49.5%,rgba(20,20,19,0.05)_50%,transparent_50.5%)]"
            : "bg-[linear-gradient(135deg,transparent_49.5%,rgba(244,242,236,0.05)_50%,transparent_50.5%)]"
        }`}
      />
      <div className="relative flex w-full min-w-0 items-center justify-between gap-2 font-mono text-[10px] tracking-[0.06em]">
        <span className="min-w-0 truncate">{slotLabel}</span>
        <span className="shrink-0 opacity-65">screenshot</span>
      </div>
    </div>
  );
}

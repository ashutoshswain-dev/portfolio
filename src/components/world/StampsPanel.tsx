"use client";

import { useEffect, useState } from "react";
import { Loader2, Stamp } from "lucide-react";
import { studioAudio } from "@/lib/audio";

export interface DeskStamp {
  id: string;
  author: string;
  note: string;
  tag: string;
  color: string;
  createdAt: string;
}

const tagColors: Record<string, string> = {
  cobalt: "border-white/28 bg-white/10 text-[#FFFFFF]",
  amber: "border-white/20 bg-white/6 text-[#E8ECF5]",
  sage: "border-white/18 bg-[#181a20] text-[#E8ECF5]",
  ink: "border-white/14 bg-[#000000] text-[#8E93A2]",
};

export function StampsPanel() {
  const [stamps, setStamps] = useState<DeskStamp[]>([]);
  const [storage, setStorage] = useState<string>("loading");
  const [author, setAuthor] = useState("");
  const [note, setNote] = useState("");
  const [color, setColor] = useState<"amber" | "cobalt" | "sage" | "ink">("amber");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadStamps() {
    try {
      const res = await fetch("/api/stamps");
      const data = await res.json();
      if (res.ok && Array.isArray(data.stamps)) {
        setStamps(data.stamps as DeskStamp[]);
        setStorage(data.storage ?? "memory");
      }
    } catch {
      setStorage("offline");
    }
  }

  useEffect(() => {
    void loadStamps();
  }, []);

  async function handlePin(e: React.FormEvent) {
    e.preventDefault();
    if (!author.trim() || !note.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/stamps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: author.trim(),
          note: note.trim(),
          tag: "NOTE",
          color,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error ?? "Could not pin stamp.");
        return;
      }
      setStamps((prev) => [data.stamp as DeskStamp, ...prev].slice(0, 18));
      setStorage(data.storage ?? storage);
      setNote("");
      studioAudio.playStamp();
      setFeedback(`Pinned (${data.rateLimit?.remaining ?? "ok"} left)`);
    } catch {
      setFeedback("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="rounded-[18px] border border-white/14 bg-[#0D0E12] text-[#FFFFFF] p-4 w-[310px]"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]">
          <Stamp className="h-3.5 w-3.5" /> Desk Stamps
        </span>
        <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] uppercase text-[#8E93A2]">
          {storage}
        </span>
      </div>

      <div className="mt-2.5 max-h-[108px] space-y-1.5 overflow-y-auto pr-1 dark-scroll">
        {stamps.length === 0 ? (
          <div className="py-3 text-center font-mono text-[10px] text-[#8E93A2]">
            No stamps yet. Leave the first mark.
          </div>
        ) : (
          stamps.map((s) => (
            <div
              key={s.id}
              className={`rounded-[10px] border px-2.5 py-1.5 text-[11px] leading-snug ${
                tagColors[s.color] ?? tagColors.amber
              }`}
            >
              <span className="font-mono text-[10px] font-semibold text-[#FFFFFF] mr-1.5">
                [{s.author}]
              </span>
              <span>{s.note}</span>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handlePin} className="mt-2.5 space-y-2 border-t border-white/10 pt-2.5">
        <div className="flex gap-1.5">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={14}
            placeholder="ID"
            className="w-16 rounded-[8px] border border-white/16 bg-[#000000] px-2 py-1.5 font-mono text-[11px] text-[#FFFFFF] placeholder:text-[#8E93A2]/60 focus:border-white focus:outline-none"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
            placeholder="Stamp a note..."
            className="flex-1 rounded-[8px] border border-white/16 bg-[#000000] px-2.5 py-1.5 text-[11px] text-[#FFFFFF] placeholder:text-[#8E93A2]/60 focus:border-white focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(["amber", "cobalt", "sage", "ink"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`h-4 w-4 rounded-full border cursor-pointer ${
                  color === c ? "ring-2 ring-offset-1 ring-offset-[#0D0E12] ring-[#FFFFFF]" : "opacity-60"
                } ${
                  c === "amber"
                    ? "bg-[#FFFFFF] border-[#FFFFFF]"
                    : c === "cobalt"
                    ? "bg-[#A8AFBF] border-[#A8AFBF]"
                    : c === "sage"
                    ? "bg-[#5A5F6E] border-[#5A5F6E]"
                    : "bg-[#1A1C22] border-white/30"
                }`}
                aria-label={`Select ${c} monochrome tone`}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting || !author.trim() || !note.trim()}
            className="mono-pill-dark inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#FFFFFF] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#000000] hover:bg-[#E8ECF5] disabled:opacity-45 cursor-pointer"
          >
            {submitting ? <Loader2 className="h-3 w-3 animate-spin" /> : "Pin"}
          </button>
        </div>
        {feedback && (
          <div className="font-mono text-[9px] text-[#8E93A2]">{feedback}</div>
        )}
      </form>
    </div>
  );
}

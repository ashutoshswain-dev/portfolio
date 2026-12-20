"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Loader2, Search, Sparkles, X } from "lucide-react";
import type { AskResponsePayload } from "@/lib/ask-engine";
import { studioAudio } from "@/lib/audio";

interface AskAshuModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  onJumpToArtifact: (artifactId: string) => void;
}

const SAMPLE_QUERIES = [
  "What is Vortexx Ops?",
  "How does TradeOS handle GST and udhaar?",
  "Tell me about Veritas Policy Agent tests and RRF",
  "What does the HRMS Platform cover?",
];

export function AskAshuModal({
  open,
  initialQuery = "",
  onClose,
  onJumpToArtifact,
}: AskAshuModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponsePayload | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
      if (initialQuery.trim().length >= 2) {
        setQuery(initialQuery);
        void submitQuery(initialQuery);
      }
    }
  }, [open, initialQuery]);

  async function submitQuery(raw: string) {
    const cleaned = raw.trim();
    if (cleaned.length < 2) return;
    setLoading(true);
    setError(null);
    studioAudio.playClick();

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Retrieval failed.");
        return;
      }
      setResult(data as AskResponsePayload);
      studioAudio.playPing();
    } catch {
      setError("Network error while querying /api/ask.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm px-4 pt-16 sm:pt-24"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Ask Ashu grounded retrieval"
            className="w-full max-w-2xl overflow-hidden rounded-[20px] border border-white/18 bg-[#0D0E12] text-[#FFFFFF] shadow-2xl"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitQuery(query);
              }}
              className="flex items-center gap-3 border-b border-white/12 bg-[#000000] px-5 py-4"
            >
              <Search className="h-4 w-4 text-[#FFFFFF] shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask Ashu about TradeOS, Veritas, Vortexx Ops, HRMS..."
                className="w-full bg-transparent text-sm text-[#FFFFFF] placeholder:text-[#8E93A2] focus:outline-none"
              />
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#FFFFFF]" />
              ) : (
                <button
                  type="submit"
                  className="rounded-full bg-[#FFFFFF] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#000000] hover:bg-[#E8ECF5] cursor-pointer"
                >
                  ASK
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1 text-[#8E93A2] hover:bg-white/10 hover:text-[#FFFFFF] cursor-pointer"
                aria-label="Close Ask Ashu"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[65vh] overflow-y-auto p-5 space-y-4">
              {!result && !error && (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2] mb-2.5">
                    + Try a grounded retrieval query
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_QUERIES.map((sq) => (
                      <button
                        key={sq}
                        type="button"
                        onClick={() => {
                          setQuery(sq);
                          void submitQuery(sq);
                        }}
                        className="mono-pill-dark rounded-full border border-white/18 bg-[#000000] px-3 py-1.5 text-left text-xs text-[#E8ECF5] cursor-pointer"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-[12px] border border-white/30 bg-white/10 px-3 py-2 text-xs text-[#FFFFFF]">
                  {error}
                </div>
              )}

              {result && (
                <div className="space-y-4">
                  <div className="rounded-[16px] border border-white/25 bg-[#000000] p-4">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#8E93A2]">
                      <span className="inline-flex items-center gap-1.5 text-[#FFFFFF]">
                        <Sparkles className="h-3 w-3" /> Grounded Answer
                      </span>
                      <span>
                        {result.mode} · {result.latencyMs}ms · {result.confidence}% match
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#FFFFFF]">
                      {result.answer}
                    </p>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2] mb-2.5">
                      Ranked Citations ({result.citations.length})
                    </div>
                    <div className="space-y-2.5">
                      {result.citations.map((cite, idx) => (
                        <div
                          key={cite.id}
                          className="rounded-[14px] border border-white/12 bg-[#000000] p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[#FFFFFF]">
                                [{idx + 1}]
                              </span>
                              <span className="text-xs font-semibold text-[#FFFFFF]">
                                {cite.title}
                              </span>
                              <span className="rounded-full border border-white/16 px-2 py-0.5 font-mono text-[9px] uppercase text-[#8E93A2]">
                                {cite.category}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] font-semibold text-[#E8ECF5]">
                              {cite.score}%
                            </span>
                          </div>

                          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/12">
                            <motion.div
                              className="h-full rounded-full bg-[#FFFFFF]"
                              initial={{ width: 0 }}
                              animate={{ width: `${cite.score}%` }}
                              transition={{ duration: 0.45, delay: idx * 0.08, ease: "easeOut" }}
                            />
                          </div>

                          <p className="mt-2 text-xs text-[#8E93A2] line-clamp-2">
                            {cite.snippet}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToArtifact(cite.artifactId);
                                onClose();
                              }}
                              className="mono-pill-dark rounded-full border border-white/22 px-3 py-1 font-mono text-[10px] font-medium text-[#FFFFFF] cursor-pointer"
                            >
                              Locate in Lab
                            </button>
                            {cite.href.startsWith("/work/") && (
                              <Link
                                href={cite.href}
                                onClick={onClose}
                                className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF] px-3 py-1 font-mono text-[10px] font-medium text-[#000000] hover:bg-[#E8ECF5]"
                              >
                                Open Dossier <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

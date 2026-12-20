"use client";

import { useEffect, useState } from "react";
import { ExternalLink, GitCommitHorizontal, RefreshCw, Terminal } from "lucide-react";
import type { GitHubPulsePayload } from "@/app/api/github/route";

export function TerminalPulseCard() {
  const [pulse, setPulse] = useState<GitHubPulsePayload | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchPulse() {
    setLoading(true);
    try {
      const res = await fetch("/api/github");
      if (res.ok) {
        const data = (await res.json()) as GitHubPulsePayload;
        setPulse(data);
      }
    } catch {
      // Preserve previous state if offline
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchPulse();
  }, []);

  const accounts = pulse?.accounts ?? [
    { username: "ashutoshswain-dev", profileUrl: "https://github.com/ashutoshswain-dev", publicRepos: null, followers: null, status: "snapshot" as const },
    { username: "ASHU00ASHU", profileUrl: "https://github.com/ASHU00ASHU", publicRepos: 3, followers: null, status: "snapshot" as const },
  ];

  return (
    <div className="select-none rounded-[18px] border border-white/14 bg-[#0D0E12] text-[#FFFFFF] p-4 w-[310px]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]">
          <Terminal className="h-3.5 w-3.5" /> GitHub Pulse
        </span>
        <div className="flex items-center gap-1.5">
          {pulse && (
            <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] uppercase text-[#8E93A2]">
              {pulse.cache}:{pulse.cacheBackend}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void fetchPulse();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="rounded-full p-1 text-[#8E93A2] hover:bg-white/10 hover:text-[#FFFFFF] cursor-pointer"
            title="Refresh GitHub pulse"
            aria-label="Refresh GitHub pulse"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Unified dual-account badges */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9px]">
        {accounts.map((acc) => (
          <a
            key={acc.username}
            href={acc.profileUrl}
            target="_blank"
            rel="noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 rounded-full border border-white/14 bg-[#000000]/80 px-2 py-0.5 text-[#E8ECF5] hover:border-white/45 transition-colors"
          >
            @{acc.username}
            {typeof acc.publicRepos === "number" ? ` · ${acc.publicRepos}` : ""}
            <ExternalLink className="h-2.5 w-2.5 opacity-60" />
          </a>
        ))}
      </div>

      <div className="mt-2.5 space-y-1.5">
        {(pulse?.recentEvents ?? []).slice(0, 3).map((ev) => (
          <div
            key={ev.id}
            className="flex items-start gap-2 rounded-[10px] border border-white/10 bg-[#000000]/80 px-2.5 py-1.5 font-mono text-[10px]"
          >
            <GitCommitHorizontal className="h-3 w-3 mt-0.5 shrink-0 text-[#E8ECF5]" />
            <div className="min-w-0">
              <div className="truncate text-[#FFFFFF]/90">{ev.summary}</div>
              <div className="truncate text-[9px] text-[#8E93A2]">{ev.repo}</div>
            </div>
          </div>
        ))}
        {!pulse && loading && (
          <div className="py-4 text-center font-mono text-[10px] text-[#8E93A2]">
            Polling GitHub pulse...
          </div>
        )}
      </div>
    </div>
  );
}

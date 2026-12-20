"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckSquare, Loader2, Mail, Printer, Square, X } from "lucide-react";
import { CONTACT_SCOPES, STUDIO_TIMELINES } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";

interface ReceiptData {
  ticketId: string;
  name: string;
  email: string;
  projectTypes: string[];
  timeline: string | null;
  createdAt: string;
  storage: "postgres" | "memory";
  emailSent: boolean;
}

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["Full-Stack Product"]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [timeline, setTimeline] = useState<string>(STUDIO_TIMELINES[1]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  function toggleScope(scope: string) {
    studioAudio.playClick();
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    studioAudio.playClick();

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          projectTypes: selectedScopes,
          timeline,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please check the form fields.");
        return;
      }
      setReceipt(data.receipt as ReceiptData);
      studioAudio.playStamp();
    } catch {
      setError("Network error while dispatching brief.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setReceipt(null);
    setName("");
    setEmail("");
    setCompany("");
    setMessage("");
    setSelectedScopes(["Full-Stack Product"]);
    setError(null);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Project brief drawer"
            className="flex h-full w-full max-w-lg flex-col border-l border-black/10 bg-[#F0F1FA] text-[#0A0A0B] shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/10 bg-[#FFFFFF] px-6 py-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5A5F6E]">
                  + Project Brief // Direct Dispatch
                </div>
                <h2 className="text-lg font-semibold text-[#0A0A0B]">
                  What are we building?
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mono-pill-light rounded-full border border-black/15 p-1.5 cursor-pointer"
                aria-label="Close contact drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {receipt ? (
                <div className="space-y-4">
                  <div className="rounded-t-[16px] border border-black/12 bg-[#FFFFFF] p-6">
                    <div className="flex items-center justify-between border-b border-dashed border-black/18 pb-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0A0A0B]">
                          ✓ Confirmation Receipt
                        </div>
                        <div className="mt-1 font-mono text-lg font-semibold text-[#0A0A0B]">
                          {receipt.ticketId}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-black/16 px-3 py-1 font-mono text-[10px] cursor-pointer"
                      >
                        <Printer className="h-3 w-3" /> Print
                      </button>
                    </div>

                    <dl className="mt-4 space-y-2.5 font-mono text-xs">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#5A5F6E]">FROM</dt>
                        <dd className="text-right font-medium">{receipt.name}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#5A5F6E]">EMAIL</dt>
                        <dd className="text-right">{receipt.email}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#5A5F6E]">TIMELINE</dt>
                        <dd className="text-right">{receipt.timeline ?? "Flexible"}</dd>
                      </div>
                      <div>
                        <dt className="text-[#5A5F6E] mb-1">SCOPES</dt>
                        <dd className="flex flex-wrap gap-1.5">
                          {receipt.projectTypes.map((scope) => (
                            <span
                              key={scope}
                              className="rounded-full border border-black/16 bg-[#F0F1FA] px-2.5 py-0.5 text-[10px] text-[#0A0A0B]"
                            >
                              {scope}
                            </span>
                          ))}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-dashed border-black/18 pt-3 text-[10px] text-[#5A5F6E]">
                        <span>STORAGE: {receipt.storage.toUpperCase()}</span>
                        <span>EMAIL: {receipt.emailSent ? "SENT (RESEND)" : "LOGGED"}</span>
                      </div>
                    </dl>
                  </div>
                  <div className="h-3 receipt-perforation -mt-4" />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="mono-pill-light flex-1 rounded-full border border-black/20 bg-[#FFFFFF] px-4 py-2.5 font-mono text-xs cursor-pointer"
                    >
                      New Brief
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 rounded-full bg-[#0A0A0B] px-4 py-2.5 font-mono text-xs text-[#FFFFFF] hover:bg-black/85 cursor-pointer"
                    >
                      Back to Studio
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5F6E] mb-2">
                      1. Select Scope(s)
                    </label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {CONTACT_SCOPES.map((scope) => {
                        const checked = selectedScopes.includes(scope);
                        return (
                          <button
                            key={scope}
                            type="button"
                            onClick={() => toggleScope(scope)}
                            className={`flex items-center gap-2 rounded-[12px] border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                              checked
                                ? "border-[#0A0A0B] bg-[#0A0A0B] text-[#FFFFFF] font-medium"
                                : "border-black/12 bg-[#FFFFFF] text-[#0A0A0B] hover:border-black/45"
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <Square className="h-3.5 w-3.5 shrink-0 opacity-45" />
                            )}
                            <span>{scope}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5A5F6E] mb-1">
                        Your Name *
                      </label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Priya Nair"
                        className="w-full rounded-[12px] border border-black/14 bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#0A0A0B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5A5F6E] mb-1">
                        Email *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-[12px] border border-black/14 bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#0A0A0B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5A5F6E] mb-1">
                        Company / Team
                      </label>
                      <input
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Optional"
                        className="w-full rounded-[12px] border border-black/14 bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#0A0A0B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5A5F6E] mb-1">
                        Timeline
                      </label>
                      <select
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="w-full rounded-[12px] border border-black/14 bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#0A0A0B] focus:outline-none"
                      >
                        {STUDIO_TIMELINES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#5A5F6E] mb-1">
                      Project Brief *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe the workflow, problem, or role you're hiring for..."
                      className="w-full rounded-[12px] border border-black/14 bg-[#FFFFFF] px-3 py-2 text-sm focus:border-[#0A0A0B] focus:outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <div className="rounded-[12px] border border-black/30 bg-black/5 px-3 py-2 text-xs text-[#0A0A0B]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0A0A0B] px-4 py-3 font-mono text-xs font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-black/85 disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Issuing Receipt...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Dispatch Brief &amp; Issue Ticket
                      </>
                    )}
                  </button>

                  <p className="flex items-center gap-1.5 font-mono text-[10px] text-[#5A5F6E]">
                    <Mail className="h-3 w-3 text-[#0A0A0B]" /> Validated with Zod · Persisted to PostgreSQL <code className="font-mono font-semibold text-[#0A0A0B]">Lead</code> table
                  </p>
                </form>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

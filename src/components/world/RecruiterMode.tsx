"use client";

import Link from "next/link";
import { ArrowUpRight, ExternalLink, FileText, Mail, MapPin } from "lucide-react";
import { OWNER, PROJECTS, ARCHIVE_PROJECTS } from "@/content/portfolio";

interface RecruiterModeProps {
  onOpenContact: () => void;
  onExitPlainMode: () => void;
}

export function RecruiterMode({ onOpenContact, onExitPlainMode }: RecruiterModeProps) {
  return (
    <div className="min-h-screen bg-[#F2F1EC] text-[#141413] pt-24 pb-16">
      <main className="mx-auto max-w-5xl px-5 sm:px-8 space-y-12">
        <section className="rounded-[18px] border border-[#141413]/10 bg-[#FAF9F5] p-7 md:p-10 shadow-[0_4px_10px_rgba(20,20,19,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#5A5F6E]">
              <MapPin className="h-3.5 w-3.5" /> {OWNER.location} · {OWNER.timezone}
            </div>
            <button
              type="button"
              onClick={onExitPlainMode}
              className="mono-pill-light rounded-full border border-black/16 px-4 py-1.5 font-mono text-[11px] cursor-pointer"
            >
              Return to full site →
            </button>
          </div>

          <h1 className="mt-5 text-4xl md:text-5xl font-semibold tracking-[-0.03em]">
            {OWNER.name}
          </h1>
          <p className="mt-1.5 font-mono text-sm uppercase tracking-wider text-[#5A5F6E]">
            {OWNER.role}
          </p>
          <p className="mt-4 max-w-2xl text-sm md:text-base leading-relaxed text-[#5A5F6E]">
            {OWNER.bio}
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <a
              href={OWNER.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0B] px-5 py-2.5 font-mono text-xs font-medium text-[#FFFFFF] hover:bg-black/85"
            >
              <FileText className="h-3.5 w-3.5" /> Download Resume PDF
            </a>
            <a
              href={OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="mono-pill-light inline-flex items-center gap-1.5 rounded-full border border-black/18 bg-[#F0F1FA] px-5 py-2.5 font-mono text-xs font-medium"
            >
              GitHub (@{OWNER.handle}) <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={OWNER.secondaryGithubUrl}
              target="_blank"
              rel="noreferrer"
              className="mono-pill-light inline-flex items-center gap-1.5 rounded-full border border-black/18 bg-[#F0F1FA] px-5 py-2.5 font-mono text-xs font-medium"
            >
              R&amp;D (@{OWNER.secondaryGithubHandle}) <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onOpenContact}
              className="mono-pill-light inline-flex items-center gap-1.5 rounded-full border border-black/18 bg-[#FFFFFF] px-5 py-2.5 font-mono text-xs font-medium cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" /> Start a Brief
            </button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5F6E]">
            + Selected Systems &amp; Flagship Projects ({PROJECTS.length})
          </h2>
          <div className="space-y-4">
            {PROJECTS.map((project) => (
              <article
                key={project.slug}
                className="rounded-[20px] border border-black/10 bg-[#FFFFFF] p-6 md:p-7 shadow-[0_6px_10px_rgba(0,0,0,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#5A5F6E]">
                      {project.code} / {project.category}
                    </div>
                    <h3 className="mt-1 text-2xl font-semibold tracking-tight">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#5A5F6E]">{project.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0B] px-3.5 py-1.5 font-mono text-xs font-medium text-[#FFFFFF] hover:bg-black/85"
                      >
                        {project.liveLabel ?? "Live"} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/work/${project.slug}`}
                      className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-black/18 px-3.5 py-1.5 font-mono text-xs font-medium"
                    >
                      Dossier <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#5A5F6E]">
                  {project.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-black/10 bg-[#F0F1FA] px-2.5 py-0.5 font-mono text-[11px]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#5A5F6E]">
            + R&amp;D &amp; Selected Archive · @{OWNER.secondaryGithubHandle} ({ARCHIVE_PROJECTS.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {ARCHIVE_PROJECTS.map((item) => (
              <article
                key={item.id}
                className="rounded-[18px] border border-black/10 bg-[#FFFFFF] p-5 flex flex-col justify-between shadow-[0_6px_10px_rgba(0,0,0,0.04)]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#5A5F6E]">
                    <span>{item.code}</span>
                    <span>{item.category}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#0A0A0B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A5F6E]">
                    {item.approach}
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#0A0A0B]">
                    {item.outcome}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-black/10 space-y-2.5">
                  <div className="flex flex-wrap gap-1">
                    {item.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/10 bg-[#F0F1FA] px-2 py-0.5 font-mono text-[10px]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mono-pill-light inline-flex items-center gap-1 rounded-full border border-black/18 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider"
                    >
                      GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                    {item.demoUrl && (
                      <a
                        href={item.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-[#0A0A0B] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#FFFFFF] hover:bg-black/85"
                      >
                        Demo <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {OWNER.stackGroups.map((group) => (
            <div
              key={group.label}
              className="rounded-[18px] border border-black/10 bg-[#FFFFFF] p-5 shadow-[0_6px_10px_rgba(0,0,0,0.04)]"
            >
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5A5F6E]">
                + {group.label}
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-black/10 bg-[#F0F1FA] px-2.5 py-0.5 font-mono text-xs"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

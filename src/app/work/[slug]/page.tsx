import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Database, ExternalLink, FileText, Layers, ShieldCheck } from "lucide-react";
import { OWNER, PROJECTS, getProjectBySlug } from "@/content/portfolio";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Dossier" };
  return {
    title: project.title,
    description: `${project.subtitle} — ${project.summary}`,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length]!;
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]!;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#F4F2EC]">
      <header className="sticky top-0 z-30 border-b border-[#F4F2EC]/12 bg-[#0A0A0B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.16em] text-[#FFFFFF] hover:text-[#8E93A2] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO WORK
          </Link>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <a
              href={OWNER.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="mono-pill-dark inline-flex items-center gap-1 rounded-full border border-white/22 px-3 py-1"
            >
              GITHUB <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={OWNER.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#FFFFFF] px-3.5 py-1 text-[#000000] hover:bg-[#E8ECF5] transition-colors"
            >
              <FileText className="h-3 w-3" /> RESUME PDF
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 md:py-16">
        <div className="rounded-[20px] border border-white/14 bg-[#0D0E12] overflow-hidden">
          <div className="h-[2px] w-full bg-white/40" />
          <div className="p-7 md:p-11">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="rounded-full border border-white/30 bg-white/10 px-3 py-0.5 text-[#FFFFFF]">
                  + {project.code} {"//"} {project.status}
                </span>
                <span className="rounded-full border border-white/15 px-3 py-0.5 text-[#8E93A2]">
                  {project.category}
                </span>
              </div>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#000000] hover:bg-[#E8ECF5]"
                >
                  {project.liveLabel ?? "Live Portal"} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <h1 className="mt-5 text-4xl md:text-6xl font-semibold tracking-[-0.03em] text-[#FFFFFF]">
              {project.title}
            </h1>
            <p className="mt-2 text-lg md:text-xl text-[#8E93A2]">
              {project.subtitle}
            </p>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#E8ECF5]/85">
              {project.summary}
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/16 bg-[#000000] px-3 py-1 font-mono text-xs text-[#E8ECF5]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-12">
          <section className="md:col-span-7 space-y-6">
            <div className="rounded-[20px] border border-white/14 bg-[#0D0E12] p-6">
              <h2 className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]">
                <ShieldCheck className="h-4 w-4 text-[#8E93A2]" /> Problem Context
              </h2>
              <p className="mt-3 leading-relaxed text-[#E8ECF5]/80">
                {project.problem}
              </p>
            </div>

            <div className="rounded-[20px] border border-white/14 bg-[#0D0E12] p-6">
              <h2 className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]">
                <Layers className="h-4 w-4 text-[#8E93A2]" /> System Architecture
              </h2>
              <ul className="mt-4 space-y-3">
                {project.architecture.map((line, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-[#E8ECF5]/80">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFFFFF]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[20px] border border-white/14 bg-[#0D0E12] p-6">
              <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF]">
                Verified Capabilities
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {project.highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-[14px] border border-white/12 bg-[#000000] p-4 text-sm font-medium text-[#FFFFFF]"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="md:col-span-5">
            <div className="rounded-[20px] border border-white/25 xray-blueprint-grid p-6 text-[#FFFFFF]">
              <div className="flex items-center justify-between border-b border-white/20 pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-[#FFFFFF]">
                  <Database className="h-3.5 w-3.5" /> BLUEPRINT SPEC
                </span>
                <span className="font-mono text-[10px] text-[#8E93A2]">X-RAY SHEET</span>
              </div>

              <div className="mt-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
                  Core Tables
                </div>
                <div className="mt-1 font-mono text-sm font-medium text-[#FFFFFF]">
                  {project.xray.tableName}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {project.xray.columns.map((col) => (
                    <span
                      key={col}
                      className="rounded-full border border-white/25 bg-black/60 px-2.5 py-0.5 font-mono text-[11px] text-[#E8ECF5]"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
                  Representative Endpoints
                </div>
                <ul className="mt-2 space-y-1.5 font-mono text-xs text-[#FFFFFF]">
                  {project.xray.endpoints.map((ep) => (
                    <li
                      key={ep}
                      className="rounded-[10px] border border-white/18 bg-black/55 px-3 py-1.5"
                    >
                      {ep}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
                  Request Flow
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  {project.xray.topologyNodes.map((node, i) => (
                    <span key={node} className="inline-flex items-center gap-1.5">
                      <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[#FFFFFF]">
                        {node}
                      </span>
                      {i < project.xray.topologyNodes.length - 1 && (
                        <span className="text-[#8E93A2]">→</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        <nav className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href={`/work/${prevProject.slug}`}
            className="group rounded-[18px] border border-white/14 bg-[#0D0E12] p-5 hover:border-white/50 transition-colors"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
              ← Previous Dossier
            </div>
            <div className="mt-1 text-lg font-medium text-[#FFFFFF]">
              {prevProject.title}
            </div>
          </Link>
          <Link
            href={`/work/${nextProject.slug}`}
            className="group rounded-[18px] border border-white/14 bg-[#0D0E12] p-5 text-right hover:border-white/50 transition-colors"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
              Next Dossier →
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 text-lg font-medium text-[#FFFFFF]">
              {nextProject.title}
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </nav>
      </main>
    </div>
  );
}

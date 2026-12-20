"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Matter from "matter-js";
import { ArrowUpRight, Database, RotateCcw, Send } from "lucide-react";
import { PROJECTS, type ProjectCaseStudy } from "@/content/portfolio";
import { studioAudio } from "@/lib/audio";
import { PeekBioCard } from "./PeekBioCard";
import { TerminalPulseCard } from "./TerminalPulseCard";
import { StampsPanel } from "./StampsPanel";

interface ArtifactDef {
  id: string;
  width: number;
  height: number;
  relX: number;
  relY: number;
  angle: number;
}

interface BodyPose {
  x: number;
  y: number;
  angle: number;
}

// 8 artifacts including all 4 real flagship systems (TradeOS, Veritas, Vortexx Ops, HRMS)
const ARTIFACT_DEFS: ArtifactDef[] = [
  { id: "artifact-tradeos", width: 296, height: 214, relX: 0.14, relY: 0.24, angle: -0.02 },
  { id: "artifact-veritas", width: 312, height: 228, relX: 0.39, relY: 0.22, angle: 0.015 },
  { id: "artifact-vortexx", width: 296, height: 214, relX: 0.64, relY: 0.23, angle: -0.018 },
  { id: "artifact-hrms", width: 292, height: 210, relX: 0.87, relY: 0.25, angle: 0.02 },
  { id: "artifact-bio", width: 310, height: 216, relX: 0.16, relY: 0.72, angle: 0.016 },
  { id: "artifact-terminal", width: 310, height: 214, relX: 0.42, relY: 0.74, angle: -0.014 },
  { id: "artifact-contact", width: 256, height: 112, relX: 0.64, relY: 0.64, angle: 0.012 },
  { id: "artifact-stamps", width: 310, height: 244, relX: 0.86, relY: 0.73, angle: -0.015 },
];

function ProjectArtifactCard({
  project,
  highlighted,
}: {
  project: ProjectCaseStudy;
  highlighted: boolean;
}) {
  return (
    <div
      className={`select-none h-full w-full overflow-hidden rounded-[18px] border bg-[#0D0E12] text-[#FFFFFF] flex flex-col justify-between transition-shadow ${
        highlighted
          ? "border-[#FFFFFF] ring-4 ring-white/30"
          : "border-white/14"
      }`}
    >
      <div>
        <div className="h-[2px] w-full bg-white/35" />
        <div className="p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[#8E93A2]">
              + {project.code} · {project.category}
            </span>
            <Link
              href={`/work/${project.slug}`}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="mono-pill-dark inline-flex items-center gap-0.5 rounded-full border border-white/22 bg-[#000000] px-2 py-0.5 font-mono text-[9px] font-medium text-[#FFFFFF]"
            >
              OPEN <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
          </div>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#FFFFFF]">
            {project.title}
          </h3>
          <p className="mt-1 text-[11px] leading-snug text-[#8E93A2]">
            {project.summary}
          </p>
        </div>
      </div>

      <div className="px-3.5 pb-3 flex flex-wrap gap-1">
        {project.stack.slice(0, 4).map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/14 bg-[#000000] px-2 py-0.5 font-mono text-[9px] text-[#E8ECF5]"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

interface GravityCanvasProps {
  gravityOn: boolean;
  xrayActive: boolean;
  highlightedId: string | null;
  onOpenContact: () => void;
}

export function GravityCanvas({
  gravityOn,
  xrayActive,
  highlightedId,
  onOpenContact,
}: GravityCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<Map<string, Matter.Body>>(new Map());
  const gravityRef = useRef(gravityOn);
  const lastCollisionAtRef = useRef(0);

  const [arenaSize, setArenaSize] = useState({ width: 1320, height: 740 });
  const [poses, setPoses] = useState<Record<string, BodyPose>>(() => {
    const init: Record<string, BodyPose> = {};
    for (const d of ARTIFACT_DEFS) {
      init[d.id] = { x: d.relX * 1320, y: d.relY * 740, angle: d.angle };
    }
    return init;
  });
  const [cursor, setCursor] = useState({ x: 660, y: 340, inside: false });

  useEffect(() => {
    gravityRef.current = gravityOn;
    const engine = engineRef.current;
    if (!engine) return;
    engine.gravity.y = gravityOn ? 1.05 : 0;

    if (!gravityOn) {
      for (const body of bodiesRef.current.values()) {
        Matter.Body.setVelocity(body, {
          x: (Math.random() - 0.5) * 1.4,
          y: -1.4 - Math.random() * 1.2,
        });
        Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.015);
      }
    }
  }, [gravityOn]);

  const resetLayout = useCallback(() => {
    studioAudio.playClick();
    const w = containerRef.current?.clientWidth ?? arenaSize.width;
    const h = containerRef.current?.clientHeight ?? arenaSize.height;
    for (const def of ARTIFACT_DEFS) {
      const body = bodiesRef.current.get(def.id);
      if (!body) continue;
      const clampedX = Math.max(def.width / 2 + 12, Math.min(w - def.width / 2 - 12, def.relX * w));
      const clampedY = Math.max(def.height / 2 + 34, Math.min(h - def.height / 2 - 12, def.relY * h));
      Matter.Body.setPosition(body, { x: clampedX, y: clampedY });
      Matter.Body.setAngle(body, def.angle);
      Matter.Body.setVelocity(body, { x: 0, y: 0 });
      Matter.Body.setAngularVelocity(body, 0);
    }
  }, [arenaSize.height, arenaSize.width]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;
    // Skip Matter.js engine & rAF completely on mobile viewports where desktop physics arena is hidden
    if (window.innerWidth < 768) return;

    const width = Math.max(360, container.clientWidth);
    const height = Math.max(660, container.clientHeight);
    setArenaSize({ width, height });

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: gravityRef.current ? 1.05 : 0, scale: 0.001 },
    });
    engineRef.current = engine;

    const wallThick = 600;
    const walls = [
      Matter.Bodies.rectangle(width / 2, height + wallThick / 2, width + 1200, wallThick, { isStatic: true, restitution: 0.35 }),
      Matter.Bodies.rectangle(width / 2, -wallThick / 2, width + 1200, wallThick, { isStatic: true, restitution: 0.3 }),
      Matter.Bodies.rectangle(-wallThick / 2, height / 2, wallThick, height + 1200, { isStatic: true, restitution: 0.35 }),
      Matter.Bodies.rectangle(width + wallThick / 2, height / 2, wallThick, height + 1200, { isStatic: true, restitution: 0.35 }),
    ];
    Matter.Composite.add(engine.world, walls);

    const defById = new Map(ARTIFACT_DEFS.map((d) => [d.id, d]));
    const bodyMap = new Map<string, Matter.Body>();
    for (const def of ARTIFACT_DEFS) {
      const startX = Math.max(def.width / 2 + 12, Math.min(width - def.width / 2 - 12, def.relX * width));
      const startY = Math.max(def.height / 2 + 34, Math.min(height - def.height / 2 - 12, def.relY * height));
      const body = Matter.Bodies.rectangle(startX, startY, def.width, def.height, {
        restitution: 0.28,
        friction: 0.35,
        frictionStatic: 0.6,
        frictionAir: 0.04,
        chamfer: { radius: 14 },
        angle: def.angle,
        label: def.id,
      });
      bodyMap.set(def.id, body);
    }
    bodiesRef.current = bodyMap;
    Matter.Composite.add(engine.world, Array.from(bodyMap.values()));

    const bounds = { width, height };
    const mouse = Matter.Mouse.create(container);
    mouse.element.removeEventListener("wheel", (mouse as unknown as { mousewheel: EventListener }).mousewheel);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.18, render: { visible: false } },
    });
    Matter.Composite.add(engine.world, mouseConstraint);

    Matter.Events.on(engine, "collisionStart", (event) => {
      const now = performance.now();
      if (now - lastCollisionAtRef.current < 95) return;
      const firstPair = event.pairs[0];
      if (!firstPair) return;
      const speed = Math.hypot(
        firstPair.bodyA.velocity.x - firstPair.bodyB.velocity.x,
        firstPair.bodyA.velocity.y - firstPair.bodyB.velocity.y
      );
      if (speed > 2.2) {
        lastCollisionAtRef.current = now;
        studioAudio.playCollision(Math.min(1, speed / 10));
      }
    });

    let rafId = 0;
    let isVisible = false;
    let tabHidden = document.hidden;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_DT = 1000 / 60;

    const startLoop = () => {
      if (rafId || !isVisible || tabHidden) return;
      lastTime = performance.now();
      accumulator = 0;
      rafId = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const loop = (time: number) => {
      if (!isVisible || tabHidden) {
        rafId = 0;
        return;
      }
      const frameDelta = Math.min(48, Math.max(0, time - lastTime));
      lastTime = time;
      accumulator += frameDelta;

      let steps = 0;
      while (accumulator >= FIXED_DT && steps < 2) {
        if (!gravityRef.current) {
          let i = 0;
          for (const body of bodyMap.values()) {
            i += 1;
            if (mouseConstraint.body === body) continue;
            const phase = time * 0.0005 + i * 1.7;
            Matter.Body.applyForce(body, body.position, {
              x: Math.sin(phase) * 0.000012,
              y: Math.cos(phase * 1.15) * 0.00001,
            });
          }
        }
        Matter.Engine.update(engine, FIXED_DT);
        accumulator -= FIXED_DT;
        steps += 1;
      }

      const nextPoses: Record<string, BodyPose> = {};
      for (const [id, body] of bodyMap.entries()) {
        const def = defById.get(id);
        const halfW = (def?.width ?? 280) / 2;
        const halfH = (def?.height ?? 180) / 2;

        let vx = Math.max(-18, Math.min(18, body.velocity.x));
        let vy = Math.max(-18, Math.min(18, body.velocity.y));
        let px = body.position.x;
        let py = body.position.y;
        let clamped = false;

        if (px < halfW + 6) {
          px = halfW + 6;
          vx = Math.abs(vx) * 0.3;
          clamped = true;
        } else if (px > bounds.width - halfW - 6) {
          px = bounds.width - halfW - 6;
          vx = -Math.abs(vx) * 0.3;
          clamped = true;
        }

        if (py < halfH + 34) {
          py = halfH + 34;
          vy = Math.abs(vy) * 0.25;
          clamped = true;
        } else if (py > bounds.height - halfH - 6) {
          py = bounds.height - halfH - 6;
          vy = -Math.abs(vy) * 0.25;
          clamped = true;
        }

        if (clamped) {
          Matter.Body.setPosition(body, { x: px, y: py });
          Matter.Body.setVelocity(body, { x: vx, y: vy });
        }

        nextPoses[id] = { x: px, y: py, angle: body.angle };
      }
      setPoses(nextPoses);
      rafId = window.requestAnimationFrame(loop);
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startLoop();
              else stopLoop();
            },
            { rootMargin: "200px 0px" }
          )
        : null;
    if (io) {
      io.observe(container);
    } else {
      isVisible = true;
      startLoop();
    }

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (tabHidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resizeObserver = new ResizeObserver(() => {
      const newW = Math.max(360, container.clientWidth);
      const newH = Math.max(660, container.clientHeight);
      bounds.width = newW;
      bounds.height = newH;
      setArenaSize({ width: newW, height: newH });
      Matter.Body.setPosition(walls[0]!, { x: newW / 2, y: newH + wallThick / 2 });
      Matter.Body.setPosition(walls[1]!, { x: newW / 2, y: -wallThick / 2 });
      Matter.Body.setPosition(walls[2]!, { x: -wallThick / 2, y: newH / 2 });
      Matter.Body.setPosition(walls[3]!, { x: newW + wallThick / 2, y: newH / 2 });
    });
    resizeObserver.observe(container);

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      resizeObserver.disconnect();
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engineRef.current = null;
    };
  }, []);

  const topologyLines = useMemo(() => {
    const t = poses["artifact-tradeos"];
    const v = poses["artifact-veritas"];
    const vx = poses["artifact-vortexx"];
    const h = poses["artifact-hrms"];
    const contact = poses["artifact-contact"];
    const pairs: Array<[BodyPose | undefined, BodyPose | undefined]> = [
      [t, v],
      [v, vx],
      [vx, h],
      [vx, contact],
      [v, contact],
    ];
    return pairs.filter((p): p is [BodyPose, BodyPose] => Boolean(p[0] && p[1]));
  }, [poses]);

  return (
    <div className="relative">
      <div
        ref={containerRef}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top, inside: true });
        }}
        onMouseLeave={() => setCursor((c) => ({ ...c, inside: false }))}
        className={`hidden md:block relative w-full h-[740px] overflow-hidden rounded-[20px] border border-white/14 lab-dot-grid ${
          xrayActive ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
        }`}
      >
        <div className="pointer-events-none absolute left-5 top-3.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E93A2]">
          + LAB CANVAS · {gravityOn ? "1.05G ACTIVE" : "0.00G DRIFT"} · DRAG &amp; THROW
        </div>

        <div className="absolute right-4 top-2.5 z-20">
          <button
            type="button"
            onClick={resetLayout}
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="mono-pill-dark inline-flex items-center gap-1 rounded-full border border-white/22 bg-[#0D0E12] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#E8ECF5] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Re-Rack
          </button>
        </div>

        {ARTIFACT_DEFS.map((def) => {
          const pose = poses[def.id] ?? {
            x: def.relX * arenaSize.width,
            y: def.relY * arenaSize.height,
            angle: def.angle,
          };
          const isHi = highlightedId === def.id;

          let content: React.ReactNode = null;
          if (def.id === "artifact-tradeos") {
            content = <ProjectArtifactCard project={PROJECTS[0]!} highlighted={isHi} />;
          } else if (def.id === "artifact-veritas") {
            content = <ProjectArtifactCard project={PROJECTS[1]!} highlighted={isHi} />;
          } else if (def.id === "artifact-vortexx") {
            content = <ProjectArtifactCard project={PROJECTS[2]!} highlighted={isHi} />;
          } else if (def.id === "artifact-hrms") {
            content = <ProjectArtifactCard project={PROJECTS[3]!} highlighted={isHi} />;
          } else if (def.id === "artifact-bio") {
            content = (
              <div className={isHi ? "rounded-[18px] ring-4 ring-white/35" : ""}>
                <PeekBioCard />
              </div>
            );
          } else if (def.id === "artifact-terminal") {
            content = (
              <div className={isHi ? "rounded-[18px] ring-4 ring-white/35" : ""}>
                <TerminalPulseCard />
              </div>
            );
          } else if (def.id === "artifact-stamps") {
            content = (
              <div className={isHi ? "rounded-[18px] ring-4 ring-white/35" : ""}>
                <StampsPanel />
              </div>
            );
          } else if (def.id === "artifact-contact") {
            content = (
              <div
                className={`select-none h-full w-full rounded-[16px] border bg-[#FFFFFF] p-4 text-[#000000] flex flex-col justify-between ${
                  isHi ? "border-[#000000] ring-4 ring-white/45" : "border-white"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-[#5A5F6E]">
                  <span>+ CONTACT TICKET</span>
                  <span>DIRECT RECEIPT</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">Start a build brief</div>
                    <div className="font-mono text-[9px] text-[#5A5F6E]">
                      Zod + PostgreSQL receipt
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenContact}
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#000000] text-[#FFFFFF] hover:scale-105 transition-transform cursor-pointer"
                    aria-label="Open contact drawer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          }

          return (
            <div
              key={def.id}
              style={{
                width: def.width,
                height: def.height,
                transform: `translate3d(${pose.x - def.width / 2}px, ${pose.y - def.height / 2}px, 0) rotate(${pose.angle}rad)`,
              }}
              className={`absolute left-0 top-0 will-change-transform ${isHi ? "z-30" : "z-10"}`}
            >
              {content}
            </div>
          );
        })}

        {/* Monochrome Silver-White X-Ray Blueprint Lens */}
        {xrayActive && (
          <>
            <div
              className="pointer-events-none absolute inset-0 z-30 xray-blueprint-grid transition-[clip-path] duration-75"
              style={{
                clipPath: `circle(165px at ${cursor.inside ? cursor.x : arenaSize.width / 2}px ${cursor.inside ? cursor.y : arenaSize.height / 2}px)`,
              }}
            >
              <svg className="absolute inset-0 h-full w-full">
                {topologyLines.map(([a, b], idx) => (
                  <line
                    key={idx}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#E8ECF5"
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                    strokeDasharray="5 5"
                  />
                ))}
              </svg>

              {ARTIFACT_DEFS.map((def) => {
                const pose = poses[def.id] ?? {
                  x: def.relX * arenaSize.width,
                  y: def.relY * arenaSize.height,
                  angle: def.angle,
                };
                const project = PROJECTS.find((p) => p.artifactId === def.id);
                return (
                  <div
                    key={`xray-${def.id}`}
                    style={{
                      width: def.width,
                      height: def.height,
                      transform: `translate3d(${pose.x - def.width / 2}px, ${pose.y - def.height / 2}px, 0) rotate(${pose.angle}rad)`,
                    }}
                    className="absolute left-0 top-0 rounded-[16px] border border-white/60 bg-[#08090C]/92 p-3 font-mono text-[10px] text-[#FFFFFF]"
                  >
                    <div className="flex items-center justify-between border-b border-white/25 pb-1 text-[#E8ECF5]">
                      <span className="inline-flex items-center gap-1">
                        <Database className="h-3 w-3" />
                        {project ? project.xray.tableName : def.id.replace("artifact-", "").toUpperCase()}
                      </span>
                      <span>X-RAY</span>
                    </div>
                    {project ? (
                      <div className="mt-2 space-y-1.5">
                        <div className="flex flex-wrap gap-1">
                          {project.xray.columns.slice(0, 4).map((c) => (
                            <span key={c} className="border border-white/30 px-1 py-0.5 text-[9px] text-[#E8ECF5]">
                              {c}
                            </span>
                          ))}
                        </div>
                        <div className="space-y-0.5 text-[9px] text-[#8E93A2]">
                          {project.xray.endpoints.slice(0, 3).map((ep) => (
                            <div key={ep}>› {ep}</div>
                          ))}
                        </div>
                        <div className="text-[9px] text-[#FFFFFF] pt-1">
                          {project.xray.topologyNodes.join(" → ")}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 space-y-1 text-[9px] text-[#8E93A2]">
                        <div>x:{Math.round(pose.x)} y:{Math.round(pose.y)}</div>
                        <div>θ:{pose.angle.toFixed(2)} rad</div>
                        {def.id === "artifact-stamps" && <div>TABLE: stamps · RL: redis/5 per 5m</div>}
                        {def.id === "artifact-contact" && <div>TABLE: leads · ZOD + RESEND</div>}
                        {def.id === "artifact-terminal" && <div>CACHE: github:pulse (TTL 600s)</div>}
                        {def.id === "artifact-bio" && <div>ORIGIN: bhubaneswar.in // IST</div>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div
              className="pointer-events-none absolute z-40 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/85 shadow-[0_0_36px_rgba(255,255,255,0.22)]"
              style={{
                left: cursor.inside ? cursor.x : arenaSize.width / 2,
                top: cursor.inside ? cursor.y : arenaSize.height / 2,
              }}
            >
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-[#FFFFFF] px-3 py-0.5 font-mono text-[9px] font-medium tracking-[0.18em] text-[#000000] whitespace-nowrap">
                X-RAY LENS // SCHEMA &amp; TOPOLOGY
              </span>
            </div>
          </>
        )}
      </div>

      {/* Mobile Clean Vertical Stack */}
      <div className="md:hidden space-y-4">
        {PROJECTS.map((project) => (
          <div key={project.slug} className="min-h-[190px]">
            <ProjectArtifactCard project={project} highlighted={highlightedId === project.artifactId} />
          </div>
        ))}
        <div className="flex flex-col items-center gap-4">
          <PeekBioCard />
          <TerminalPulseCard />
          <StampsPanel />
          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex w-full max-w-[330px] items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#000000] cursor-pointer"
          >
            Start a Build Brief <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

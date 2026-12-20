import fs from "node:fs";
import path from "node:path";
import { StudioShell } from "@/components/world/StudioShell";
import { PROJECTS } from "@/content/portfolio";

export interface AvailableMediaMap {
  portrait: string | null;
  projects: Record<string, string | null>;
}

function findMediaFile(baseName: string): string | null {
  const mediaDir = path.join(process.cwd(), "public", "media");
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    const filePath = path.join(mediaDir, `${baseName}.${ext}`);
    if (fs.existsSync(filePath)) {
      return `/media/${baseName}.${ext}`;
    }
  }
  return null;
}

export default function HomePage() {
  const projects: Record<string, string | null> = {};
  for (const p of PROJECTS) {
    projects[p.slug] = findMediaFile(p.slug);
  }

  const availableMedia: AvailableMediaMap = {
    portrait: findMediaFile("ashutosh"),
    projects,
  };

  return <StudioShell availableMedia={availableMedia} />;
}

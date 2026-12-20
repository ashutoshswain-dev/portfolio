import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createStampSafe, listStampsSafe } from "@/lib/db";
import { checkRateLimit } from "@/lib/redis";

export const runtime = "nodejs";

const stampSchema = z.object({
  author: z.string().trim().min(1, "Add your initials or name.").max(20),
  note: z.string().trim().min(3, "Note must be at least 3 characters.").max(120, "Keep desk notes under 120 characters."),
  tag: z.enum(["NOTE", "PROP", "BUG", "SHIP", "HI"]).optional().default("NOTE"),
  color: z.enum(["amber", "cobalt", "sage", "ink"]).optional().default("amber"),
});

export async function GET() {
  const { records, storage } = await listStampsSafe(20);
  return NextResponse.json(
    { stamps: records, storage },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "local";
    const rl = await checkRateLimit(`rl:stamps:${ip}`, 5, 300);

    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Stamp press cooling down. Retry in ${rl.resetInSeconds}s.`,
          remaining: 0,
          backend: rl.backend,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = stampSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid stamp payload." },
        { status: 400 }
      );
    }

    const xPct = Math.round(14 + Math.random() * 72);
    const yPct = Math.round(16 + Math.random() * 68);

    const saved = await createStampSafe({
      author: parsed.data.author.toUpperCase(),
      note: parsed.data.note,
      tag: parsed.data.tag,
      color: parsed.data.color,
      xPct,
      yPct,
    });

    return NextResponse.json(
      {
        stamp: saved.record,
        storage: saved.storage,
        rateLimit: {
          remaining: rl.remaining,
          backend: rl.backend,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create studio stamp." },
      { status: 400 }
    );
  }
}

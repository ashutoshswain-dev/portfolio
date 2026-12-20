import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runAskRetrieval } from "@/lib/ask-engine";

export const runtime = "nodejs";

const askSchema = z.object({
  query: z.string().trim().min(2, "Query must be at least 2 characters.").max(280, "Query is too long."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = askSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid query payload." },
        { status: 400 }
      );
    }

    const result = runAskRetrieval(parsed.data.query);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Could not parse request body." },
      { status: 400 }
    );
  }
}

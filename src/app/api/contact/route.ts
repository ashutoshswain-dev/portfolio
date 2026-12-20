import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { createLeadSafe } from "@/lib/db";
import { checkRateLimit } from "@/lib/redis";

export const runtime = "nodejs";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  company: z.string().trim().max(100).optional().default(""),
  projectTypes: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one thing we are building.")
    .max(6),
  timeline: z.string().trim().max(60).optional().default("Flexible / Exploring"),
  message: z.string().trim().min(8, "Share a short brief (min 8 characters).").max(2000),
});

function generateTicketId(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AS-${datePart}-${randPart}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "local";
    const rl = await checkRateLimit(`rl:contact:${ip}`, 6, 600);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please try again in ${rl.resetInSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Validation failed.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const ticketId = generateTicketId();
    let emailSent = false;

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "hello@ashutoshswain.dev";
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "Studio Receipts <onboarding@resend.dev>";

    if (resendKey) {
      try {
        const resend = new Resend(resendKey);
        const { error } = await resend.emails.send({
          from: fromEmail,
          to: toEmail,
          replyTo: parsed.data.email,
          subject: `[${ticketId}] New Studio Brief from ${parsed.data.name}`,
          text: [
            `Ticket: ${ticketId}`,
            `From: ${parsed.data.name} <${parsed.data.email}>`,
            `Company: ${parsed.data.company || "N/A"}`,
            `Scopes: ${parsed.data.projectTypes.join(", ")}`,
            `Timeline: ${parsed.data.timeline}`,
            "",
            parsed.data.message,
          ].join("\n"),
        });
        if (error) {
          console.warn("[contact] Resend dispatch rejected:", error.message);
        } else {
          emailSent = true;
        }
      } catch (err) {
        console.warn("[contact] Resend dispatch failed:", err instanceof Error ? err.message : err);
      }
    }

    const saved = await createLeadSafe({
      ticketId,
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company || null,
      projectTypes: parsed.data.projectTypes,
      timeline: parsed.data.timeline || null,
      message: parsed.data.message,
      emailSent,
    });

    return NextResponse.json(
      {
        receipt: {
          ticketId: saved.record.ticketId,
          name: saved.record.name,
          email: saved.record.email,
          projectTypes: saved.record.projectTypes,
          timeline: saved.record.timeline,
          createdAt: saved.record.createdAt,
          storage: saved.storage,
          emailSent: saved.record.emailSent,
          rateLimitBackend: rl.backend,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process contact request." },
      { status: 400 }
    );
  }
}

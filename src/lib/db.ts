import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  inMemoryLeads: LeadRecord[] | undefined;
  inMemoryStamps: StampRecord[] | undefined;
};

export interface LeadRecord {
  id: string;
  ticketId: string;
  name: string;
  email: string;
  company: string | null;
  projectTypes: string[];
  timeline: string | null;
  message: string;
  emailSent: boolean;
  createdAt: Date;
}

export interface StampRecord {
  id: string;
  author: string;
  note: string;
  tag: string;
  color: string;
  xPct: number;
  yPct: number;
  createdAt: Date;
}

function getPrismaClient(): PrismaClient | null {
  if (!isDatabaseConfigured()) return null;
  if (!globalForPrisma.prisma) {
    try {
      globalForPrisma.prisma = new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
      });
    } catch (err) {
      console.warn(
        "[db] Failed to initialize PrismaClient, using in-memory fallback:",
        err instanceof Error ? err.message : err
      );
      return null;
    }
  }
  return globalForPrisma.prisma;
}

const seedStamps: StampRecord[] = [
  {
    id: "seed-1",
    author: "ASHU",
    note: "Try toggling GRAVITY ON or holding X for blueprint X-Ray.",
    tag: "TIP",
    color: "amber",
    xPct: 24,
    yPct: 30,
    createdAt: new Date("2026-12-01T10:00:00.000Z"),
  },
  {
    id: "seed-2",
    author: "SYS",
    note: "Press Cmd+K to query the grounded knowledge base.",
    tag: "INFO",
    color: "cobalt",
    xPct: 68,
    yPct: 62,
    createdAt: new Date("2026-12-02T14:30:00.000Z"),
  },
];

export function getInMemoryLeads(): LeadRecord[] {
  if (!globalForPrisma.inMemoryLeads) {
    globalForPrisma.inMemoryLeads = [];
  }
  return globalForPrisma.inMemoryLeads;
}

export function getInMemoryStamps(): StampRecord[] {
  if (!globalForPrisma.inMemoryStamps) {
    globalForPrisma.inMemoryStamps = [...seedStamps];
  }
  return globalForPrisma.inMemoryStamps;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export async function createLeadSafe(
  input: Omit<LeadRecord, "id" | "createdAt">
): Promise<{ record: LeadRecord; storage: "postgres" | "memory" }> {
  const client = getPrismaClient();
  if (client) {
    try {
      const created = await client.lead.create({
        data: {
          ticketId: input.ticketId,
          name: input.name,
          email: input.email,
          company: input.company,
          projectTypes: input.projectTypes,
          timeline: input.timeline,
          message: input.message,
          emailSent: input.emailSent,
        },
      });
      return { record: created, storage: "postgres" };
    } catch (err) {
      console.warn("[db] Postgres unavailable for Lead write, using in-memory fallback:", err instanceof Error ? err.message : err);
    }
  }

  const record: LeadRecord = {
    ...input,
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date(),
  };
  getInMemoryLeads().unshift(record);
  return { record, storage: "memory" };
}

export async function listStampsSafe(
  limit = 24
): Promise<{ records: StampRecord[]; storage: "postgres" | "memory" }> {
  const client = getPrismaClient();
  if (client) {
    try {
      const rows = await client.stamp.findMany({
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      return { records: rows, storage: "postgres" };
    } catch (err) {
      console.warn("[db] Postgres unavailable for Stamp read, using in-memory fallback:", err instanceof Error ? err.message : err);
    }
  }

  return {
    records: getInMemoryStamps().slice(0, limit),
    storage: "memory",
  };
}

export async function createStampSafe(
  input: Omit<StampRecord, "id" | "createdAt">
): Promise<{ record: StampRecord; storage: "postgres" | "memory" }> {
  const client = getPrismaClient();
  if (client) {
    try {
      const created = await client.stamp.create({
        data: {
          author: input.author,
          note: input.note,
          tag: input.tag,
          color: input.color,
          xPct: input.xPct,
          yPct: input.yPct,
        },
      });
      return { record: created, storage: "postgres" };
    } catch (err) {
      console.warn("[db] Postgres unavailable for Stamp write, using in-memory fallback:", err instanceof Error ? err.message : err);
    }
  }

  const record: StampRecord = {
    ...input,
    id: `stp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date(),
  };
  getInMemoryStamps().unshift(record);
  return { record, storage: "memory" };
}

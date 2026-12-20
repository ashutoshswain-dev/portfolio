import { execSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL?.trim();
const directUrl = process.env.DIRECT_URL?.trim();
const vercelEnv = process.env.VERCEL_ENV?.trim();

if (!databaseUrl) {
  console.log("[vercel-build] DATABASE_URL is unset — skipping prisma migrate deploy (in-memory fallback active).");
  process.exit(0);
}

try {
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: {
      ...process.env,
      // Prefer Neon unpooled DIRECT_URL for schema migrations when provided
      DATABASE_URL: directUrl || databaseUrl,
    },
  });
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  if (vercelEnv === "production") {
    console.warn(
      "[vercel-build] WARNING: prisma migrate deploy failed in production. Continuing build so deployment isn't blocked if using `prisma db push`:",
      message
    );
  } else {
    console.warn(
      "[vercel-build] Preview/static build — skipping failed prisma migrate deploy:",
      message
    );
  }
}

import { NextResponse } from "next/server";

import { isDatabaseConfigured } from "@/lib/env";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const hasSessionSecret = Boolean(process.env.SESSION_SECRET);
  const hasEncryptionKey = Boolean(process.env.SENSITIVE_DATA_ENCRYPTION_KEY);

  return NextResponse.json({
    ready: hasDatabaseUrl && hasSessionSecret && hasEncryptionKey,
    auth: {
      databaseConfigured: isDatabaseConfigured(),
      hasDatabaseUrl,
      hasSessionSecret,
      hasEncryptionKey,
    },
    nextStep:
      "Set .env.local, run Prisma migrations, seed the database, then test signup.",
  });
}

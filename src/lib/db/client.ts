import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import { env, hasDatabase } from "@/lib/env";

import * as schema from "./schema";

export const db = hasDatabase
  ? drizzle(neon(env.databaseUrl as string), { schema })
  : null;

export function assertDb() {
  if (!db) {
    throw new Error(
      "DATABASE_URL is not configured. Add a Neon connection string to enable database-backed interactions.",
    );
  }

  return db;
}

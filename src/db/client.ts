import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { requireEnv } from "@/lib/env";
import * as schema from "./schema";

export function createDb() {
  const connectionString = requireEnv("DATABASE_URL");
  const client = postgres(connectionString, {
    prepare: false
  });

  return drizzle(client, { schema });
}

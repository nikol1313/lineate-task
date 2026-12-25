import { runner } from "node-pg-migrate";

export async function runMigrations(databaseUrl: string) {
  await runner({
    databaseUrl,
    dir: "migrations",
    migrationsTable: "pgmigrations",
    direction: "up",
  });
}

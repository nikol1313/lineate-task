import { app } from "./app.ts";
import { runMigrations } from "./db/migrate.ts";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

const port = process.env.PORT || 3000;

await runMigrations(databaseUrl);

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

import pg from "pg";

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// without this the whole server crashes if an idle connection drops
pool.on("error", (error) => console.error("Idle database client error:", error));

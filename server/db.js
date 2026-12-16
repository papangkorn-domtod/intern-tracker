import pg from "pg";

const { Pool } = pg;

pg.types.setTypeParser(1082, (value) => value);

export const pool = new Pool(
  process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : { database: process.env.DB_NAME || "intern_tracker" }
);
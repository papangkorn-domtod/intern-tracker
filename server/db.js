import pg from "pg";

const { Pool } = pg;

pg.types.setTypeParser(1082, (value) => value);

export const pool = new Pool({
  database: "intern_tracker",
});
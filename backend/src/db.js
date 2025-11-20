import pkg from "pg";
const { Pool } = pkg;

import dotenv from "dotenv";
dotenv.config();

const connectionString = process.env.DATABASE_URL;

// Validate env first
if (!connectionString) {
  console.error("❌ ERROR: DATABASE_URL is missing in .env");
  process.exit(1);
}

const isLocal =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

export const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false }
});

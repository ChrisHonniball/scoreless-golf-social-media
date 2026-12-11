import path from "node:path";

import dotenv from "dotenv";
import pg from "pg";

export async function resetInProgressRounds(userId, appDir) {
  dotenv.config({ path: path.join(appDir, ".env") });
  dotenv.config({ path: path.join(appDir, ".env.local"), override: true });

  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(`No DIRECT_URL or DATABASE_URL found in ${appDir}/.env(.local)`);
  }

  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const res = await client.query(
      'DELETE FROM "Round" WHERE "userId" = $1 AND "endedAt" IS NULL',
      [userId],
    );
    if (res.rowCount && res.rowCount > 0) {
      console.log(`Cleared ${res.rowCount} in-progress round(s) for ${userId}`);
    }
  } finally {
    await client.end();
  }
}

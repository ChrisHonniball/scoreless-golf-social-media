import path from "node:path";

import dotenv from "dotenv";
import pg from "pg";

export async function unwrapRecentTrophies(userId, count, appDir) {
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
      `UPDATE "UserTrophy"
       SET "seenAt" = NULL
       WHERE id IN (
         SELECT id FROM "UserTrophy"
         WHERE "userId" = $1
         ORDER BY "earnedAt" DESC
         LIMIT $2
       )`,
      [userId, count],
    );
    if (res.rowCount && res.rowCount > 0) {
      console.log(`Marked ${res.rowCount} trophy/trophies as unseen for ${userId}`);
    }
    await client.query(
      `UPDATE "User"
       SET "profileCardDismissedAt" = NOW(),
           "profileLaterCardDismissedAt" = NOW()
       WHERE id = $1`,
      [userId],
    );
  } finally {
    await client.end();
  }
}

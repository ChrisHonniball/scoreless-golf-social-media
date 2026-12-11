import crypto from "node:crypto";
import path from "node:path";

import dotenv from "dotenv";
import pg from "pg";

export async function ensureSimVenue(venue, appDir) {
  dotenv.config({ path: path.join(appDir, ".env") });
  dotenv.config({ path: path.join(appDir, ".env.local"), override: true });

  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(`No DIRECT_URL or DATABASE_URL found in ${appDir}/.env(.local)`);
  }

  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const existing = await client.query(
      'SELECT id FROM "SimVenue" WHERE name = $1 LIMIT 1',
      [venue.name],
    );
    if (existing.rows.length > 0) {
      await client.query(
        'UPDATE "SimVenue" SET city = $2, region = $3, latitude = $4, longitude = $5, "isEnabled" = true, "updatedAt" = NOW() WHERE id = $1',
        [existing.rows[0].id, venue.city ?? "", venue.region ?? "", venue.latitude, venue.longitude],
      );
      return existing.rows[0].id;
    }
    const id = crypto.randomUUID();
    await client.query(
      'INSERT INTO "SimVenue" (id, name, city, region, country, latitude, longitude, "isEnabled", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6, $7, true, NOW(), NOW())',
      [id, venue.name, venue.city ?? "", venue.region ?? "", "US", venue.latitude, venue.longitude],
    );
    console.log(`Seeded SimVenue "${venue.name}" (${id})`);
    return id;
  } finally {
    await client.end();
  }
}

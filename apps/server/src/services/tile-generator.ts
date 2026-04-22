import { prisma } from '../config/database';
import { Prisma } from '@prisma/client';

export async function getVectorTile(z: number, x: number, y: number): Promise<Buffer | null> {
  const results = await prisma.$queryRaw<Array<{ mvt: Buffer }>>(
    Prisma.sql`
      SELECT ST_AsMVT(tile, 'parcels', 4096, 'geom') AS mvt
      FROM (
        SELECT
          id, survey_number, village, owner_name, land_type,
          total_area_sqft, verified, confidence, registration_status,
          ST_AsMVTGeom(
            ST_Transform(geometry, 3857),
            ST_TileEnvelope(${z}::int, ${x}::int, ${y}::int),
            4096, 256, true
          ) AS geom
        FROM parcels
        WHERE geometry IS NOT NULL
          AND ST_Transform(geometry, 3857) && ST_TileEnvelope(${z}::int, ${x}::int, ${y}::int)
      ) AS tile
    `
  );
  if (!results.length || !results[0]?.mvt) return null;
  return results[0].mvt;
}

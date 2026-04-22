import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  { params }: { params: { z: string; x: string; y: string } }
) {
  try {
    const z = parseInt(params.z, 10);
    const x = parseInt(params.x, 10);
    const y = parseInt(params.y, 10);

    if ([z, x, y].some(isNaN)) {
      return NextResponse.json({ error: 'Invalid tile coordinates' }, { status: 400 });
    }

    const res = await db.query<{ mvt: Buffer }>(
      `SELECT ST_AsMVT(tile, 'parcels', 4096, 'geom') AS mvt
       FROM (
         SELECT
           id, survey_number, village, owner_name, land_type,
           total_area_sqft, verified, confidence, registration_status,
           ST_AsMVTGeom(
             ST_Transform(geometry, 3857),
             ST_TileEnvelope($1::int, $2::int, $3::int),
             4096, 256, true
           ) AS geom
         FROM parcels
         WHERE geometry IS NOT NULL
           AND ST_Transform(geometry, 3857) && ST_TileEnvelope($1::int, $2::int, $3::int)
       ) AS tile`,
      [z, x, y]
    );

    const mvt = res.rows[0]?.mvt;
    if (!mvt || mvt.length === 0) {
      return new NextResponse(null, { status: 204 });
    }

    return new NextResponse(mvt as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-protobuf',
        'Cache-Control': 'public, max-age=60',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (err) {
    console.error('Tile error:', err);
    return NextResponse.json({ error: 'Tile generation failed' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const [totals, byVillage, byLandType, byStatus] = await Promise.all([
      db.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE verified) ::int AS verified FROM parcels`),
      db.query(`SELECT village, COUNT(*)::int AS count FROM parcels GROUP BY village ORDER BY count DESC`),
      db.query(`SELECT COALESCE(land_type, 'Unknown') AS type, COUNT(*)::int AS count FROM parcels GROUP BY type`),
      db.query(`SELECT COALESCE(registration_status, 'Unknown') AS status, COUNT(*)::int AS count FROM parcels GROUP BY status`),
    ]);

    return NextResponse.json({
      totalParcels: totals.rows[0].total,
      verifiedParcels: totals.rows[0].verified,
      totalUploads: 0,
      pendingUploads: 0,
      parcelsByVillage: Object.fromEntries(byVillage.rows.map((r) => [r.village, r.count])),
      parcelsByLandType: Object.fromEntries(byLandType.rows.map((r) => [r.type, r.count])),
      parcelsByStatus: Object.fromEntries(byStatus.rows.map((r) => [r.status, r.count])),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

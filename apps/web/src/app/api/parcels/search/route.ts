import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
    if (!q) return NextResponse.json([]);

    const res = await db.query(
      `SELECT id, survey_number AS "surveyNumber", village,
              owner_name AS "ownerName", land_type AS "landType",
              total_area_sqft AS "totalAreaSqft", registration_status AS "registrationStatus"
       FROM parcels
       WHERE survey_number ILIKE $1 OR owner_name ILIKE $1 OR village ILIKE $1
       LIMIT 20`,
      [`%${q}%`]
    );

    return NextResponse.json(res.rows);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

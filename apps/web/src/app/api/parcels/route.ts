import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number(sp.get('page') ?? 1));
    const limit = Math.min(200, Math.max(1, Number(sp.get('limit') ?? 50)));
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: unknown[] = [];
    let i = 1;

    const village = sp.get('village');
    const landType = sp.get('landType');
    const verified = sp.get('verified');
    const ownershipType = sp.get('ownershipType');
    const minArea = sp.get('minArea');
    const maxArea = sp.get('maxArea');
    const status = sp.get('status');

    if (village) { conditions.push(`village ILIKE $${i++}`); params.push(`%${village}%`); }
    if (landType) { conditions.push(`land_type = $${i++}`); params.push(landType); }
    if (verified === 'true') { conditions.push(`verified = true`); }
    else if (verified === 'false') { conditions.push(`verified = false`); }
    if (ownershipType) { conditions.push(`ownership_type = $${i++}`); params.push(ownershipType); }
    if (minArea) { conditions.push(`total_area_sqft >= $${i++}`); params.push(Number(minArea)); }
    if (maxArea) { conditions.push(`total_area_sqft <= $${i++}`); params.push(Number(maxArea)); }
    if (status) { conditions.push(`registration_status = $${i++}`); params.push(status); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [dataRes, countRes] = await Promise.all([
      db.query(
        `SELECT id, survey_number AS "surveyNumber", sub_division AS "subDivision",
                village, hobli, taluk, district, state,
                owner_name AS "ownerName", owner_father_name AS "ownerFatherName",
                owner_address AS "ownerAddress", ownership_type AS "ownershipType",
                total_area_acres AS "totalAreaAcres", total_area_guntas AS "totalAreaGuntas",
                total_area_sqft AS "totalAreaSqft", land_type AS "landType",
                land_use AS "landUse", soil_type AS "soilType",
                assessment_number AS "assessmentNumber", phani_number AS "phaniNumber",
                annual_rent AS "annualRent", cess, guidance_value AS "guidanceValue",
                encumbrances, mutations, court_cases AS "courtCases",
                data_source AS "dataSource", confidence, verified, notes,
                registration_status AS "registrationStatus",
                created_at AS "createdAt", updated_at AS "updatedAt"
         FROM parcels ${where}
         ORDER BY created_at DESC
         LIMIT $${i} OFFSET $${i + 1}`,
        [...params, limit, offset]
      ),
      db.query(`SELECT COUNT(*)::int AS total FROM parcels ${where}`, params),
    ]);

    const total = countRes.rows[0].total;
    return NextResponse.json({ data: dataRes.rows, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

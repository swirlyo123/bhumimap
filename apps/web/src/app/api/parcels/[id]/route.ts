import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

const SELECT = `
  SELECT id, survey_number AS "surveyNumber", sub_division AS "subDivision",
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
  FROM parcels WHERE id = $1
`;

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const res = await db.query(SELECT, [params.id]);
    if (!res.rows.length) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(res.rows[0]);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await db.query('DELETE FROM parcels WHERE id = $1', [params.id]);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { prisma } from '../config/database';
import { ExtractedParcel } from '@bhumimap/shared';
import { logger } from '../utils/logger';

export interface ParcelQuery {
  village?: string;
  landType?: string;
  verified?: boolean;
  ownershipType?: string;
  minArea?: number;
  maxArea?: number;
  page?: number;
  limit?: number;
}

export async function queryParcels(query: ParcelQuery) {
  const {
    village,
    landType,
    verified,
    ownershipType,
    minArea,
    maxArea,
    page = 1,
    limit = 50,
  } = query;

  const where: Record<string, unknown> = {};
  if (village) where['village'] = { contains: village, mode: 'insensitive' };
  if (landType) where['landType'] = landType;
  if (verified !== undefined) where['verified'] = verified;
  if (ownershipType) where['ownershipType'] = ownershipType;
  if (minArea !== undefined || maxArea !== undefined) {
    where['totalAreaSqft'] = {};
    if (minArea !== undefined) (where['totalAreaSqft'] as Record<string, number>)['gte'] = minArea;
    if (maxArea !== undefined) (where['totalAreaSqft'] as Record<string, number>)['lte'] = maxArea;
  }

  const [data, total] = await Promise.all([
    prisma.parcel.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.parcel.count({ where }),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
}

export async function searchParcels(q: string) {
  return prisma.$queryRaw<
    Array<{
      id: string;
      survey_number: string;
      village: string;
      owner_name: string | null;
      land_type: string | null;
      total_area_sqft: number | null;
    }>
  >`
    SELECT id, survey_number, village, owner_name, land_type, total_area_sqft
    FROM parcels
    WHERE survey_number ILIKE ${'%' + q + '%'}
       OR owner_name ILIKE ${'%' + q + '%'}
       OR village ILIKE ${'%' + q + '%'}
    LIMIT 20
  `;
}

export async function getParcelsInBbox(west: number, south: number, east: number, north: number) {
  return prisma.$queryRaw<
    Array<{
      id: string;
      survey_number: string;
      village: string;
      owner_name: string | null;
      land_type: string | null;
      total_area_sqft: number | null;
      geojson: string;
      centroid_geojson: string | null;
    }>
  >`
    SELECT id, survey_number, village, owner_name, land_type, total_area_sqft,
           ST_AsGeoJSON(geometry)::text AS geojson,
           ST_AsGeoJSON(centroid)::text AS centroid_geojson
    FROM parcels
    WHERE geometry IS NOT NULL
      AND geometry && ST_MakeEnvelope(${west}, ${south}, ${east}, ${north}, 4326)
  `;
}

export async function getParcelAtPoint(lng: number, lat: number) {
  const results = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT id FROM parcels
    WHERE geometry IS NOT NULL
      AND ST_Contains(geometry, ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326))
    LIMIT 1
  `;
  if (!results.length) return null;
  return prisma.parcel.findUnique({ where: { id: results[0].id } });
}

export async function saveExtractedParcels(
  extractedParcels: ExtractedParcel[],
  uploadId: string,
  confidence: number
): Promise<{ created: number; updated: number }> {
  let created = 0;
  let updated = 0;

  for (const ep of extractedParcels) {
    try {
      const existing = await prisma.parcel.findFirst({
        where: {
          surveyNumber: ep.surveyNumber,
          subDivision: ep.subDivision ?? undefined,
          village: ep.village,
        },
      });

      if (existing) {
        await prisma.parcel.update({
          where: { id: existing.id },
          data: {
            ownerName: ep.ownerName,
            ownerFatherName: ep.ownerFatherName,
            ownerAddress: ep.ownerAddress,
            ownershipType: ep.ownershipType,
            totalAreaAcres: ep.totalAreaAcres,
            totalAreaGuntas: ep.totalAreaGuntas,
            totalAreaSqft: ep.totalAreaSqft,
            landType: ep.landType,
            landUse: ep.landUse,
            soilType: ep.soilType,
            assessmentNumber: ep.assessmentNumber,
            phaniNumber: ep.phaniNumber,
            annualRent: ep.annualRent,
            cess: ep.cess,
            guidanceValue: ep.guidanceValue,
            encumbrances: ep.encumbrances as never,
            mutations: ep.mutations as never,
            confidence,
            dataSource: uploadId,
            notes: ep.notes,
            uploads: { create: { uploadId } },
          },
        });
        updated++;
      } else {
        await prisma.parcel.create({
          data: {
            surveyNumber: ep.surveyNumber,
            subDivision: ep.subDivision,
            village: ep.village,
            hobli: ep.hobli,
            taluk: ep.taluk ?? 'Devanahalli',
            district: ep.district ?? 'Bangalore Urban',
            ownerName: ep.ownerName,
            ownerFatherName: ep.ownerFatherName,
            ownerAddress: ep.ownerAddress,
            ownershipType: ep.ownershipType,
            totalAreaAcres: ep.totalAreaAcres,
            totalAreaGuntas: ep.totalAreaGuntas,
            totalAreaSqft: ep.totalAreaSqft,
            landType: ep.landType,
            landUse: ep.landUse,
            soilType: ep.soilType,
            assessmentNumber: ep.assessmentNumber,
            phaniNumber: ep.phaniNumber,
            annualRent: ep.annualRent,
            cess: ep.cess,
            guidanceValue: ep.guidanceValue,
            encumbrances: ep.encumbrances as never,
            mutations: ep.mutations as never,
            confidence,
            dataSource: uploadId,
            notes: ep.notes,
            uploads: { create: { uploadId } },
          },
        });
        created++;
      }
    } catch (err) {
      logger.error(`Failed to save parcel ${ep.surveyNumber}`, err);
    }
  }

  return { created, updated };
}

export async function getStats() {
  const [total, verified, uploads, pendingUploads] = await Promise.all([
    prisma.parcel.count(),
    prisma.parcel.count({ where: { verified: true } }),
    prisma.upload.count(),
    prisma.upload.count({ where: { status: 'pending' } }),
  ]);

  const byVillage = await prisma.parcel.groupBy({
    by: ['village'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
  });

  const byLandType = await prisma.parcel.groupBy({
    by: ['landType'],
    _count: { id: true },
  });

  return {
    totalParcels: total,
    verifiedParcels: verified,
    totalUploads: uploads,
    pendingUploads,
    parcelsByVillage: Object.fromEntries(
      byVillage.map((r) => [r.village, r._count.id])
    ),
    parcelsByLandType: Object.fromEntries(
      byLandType.map((r) => [r.landType ?? 'Unknown', r._count.id])
    ),
  };
}

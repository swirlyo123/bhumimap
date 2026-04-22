import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import {
  queryParcels,
  searchParcels,
  getParcelsInBbox,
  getParcelAtPoint,
  getStats,
} from '../services/parcel-service';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = String(req.query['q'] ?? '').trim();
    if (!q) { res.json([]); return; }
    const results = await searchParcels(q);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

router.get('/bbox', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { n, s, e, w } = req.query;
    const north = parseFloat(String(n));
    const south = parseFloat(String(s));
    const east = parseFloat(String(e));
    const west = parseFloat(String(w));

    if ([north, south, east, west].some(isNaN)) {
      throw new AppError(400, 'Invalid bbox parameters');
    }

    const parcels = await getParcelsInBbox(west, south, east, north);
    res.json(parcels);
  } catch (err) {
    next(err);
  }
});

router.get('/point', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lat = parseFloat(String(req.query['lat']));
    const lng = parseFloat(String(req.query['lng']));

    if (isNaN(lat) || isNaN(lng)) {
      throw new AppError(400, 'Invalid lat/lng parameters');
    }

    const parcel = await getParcelAtPoint(lng, lat);
    if (!parcel) { res.status(404).json({ error: 'No parcel found at this location' }); return; }
    res.json(parcel);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await queryParcels({
      village: req.query['village'] as string,
      landType: req.query['landType'] as string,
      verified: req.query['verified'] === 'true' ? true : req.query['verified'] === 'false' ? false : undefined,
      ownershipType: req.query['ownershipType'] as string,
      minArea: req.query['minArea'] ? Number(req.query['minArea']) : undefined,
      maxArea: req.query['maxArea'] ? Number(req.query['maxArea']) : undefined,
      page: req.query['page'] ? Number(req.query['page']) : 1,
      limit: req.query['limit'] ? Math.min(Number(req.query['limit']), 200) : 50,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parcel = await prisma.parcel.findUnique({ where: { id: req.params['id'] } });
    if (!parcel) throw new AppError(404, 'Parcel not found');
    res.json(parcel);
  } catch (err) {
    next(err);
  }
});

const parcelSchema = z.object({
  surveyNumber: z.string().min(1),
  subDivision: z.string().optional().nullable(),
  village: z.string().min(1),
  hobli: z.string().optional().nullable(),
  taluk: z.string().default('Devanahalli'),
  district: z.string().default('Bangalore Urban'),
  ownerName: z.string().optional().nullable(),
  ownerFatherName: z.string().optional().nullable(),
  ownerAddress: z.string().optional().nullable(),
  ownershipType: z.string().optional().nullable(),
  totalAreaAcres: z.number().optional().nullable(),
  totalAreaGuntas: z.number().optional().nullable(),
  totalAreaSqft: z.number().optional().nullable(),
  landType: z.string().optional().nullable(),
  landUse: z.string().optional().nullable(),
  soilType: z.string().optional().nullable(),
  assessmentNumber: z.string().optional().nullable(),
  phaniNumber: z.string().optional().nullable(),
  annualRent: z.number().optional().nullable(),
  cess: z.number().optional().nullable(),
  guidanceValue: z.number().optional().nullable(),
  encumbrances: z.array(z.unknown()).optional().nullable(),
  mutations: z.array(z.unknown()).optional().nullable(),
  notes: z.string().optional().nullable(),
  verified: z.boolean().optional(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parcelSchema.parse(req.body);
    const parcel = await prisma.parcel.create({ data: data as never });
    res.status(201).json(parcel);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = parcelSchema.partial().parse(req.body);
    const parcel = await prisma.parcel.update({
      where: { id: req.params['id'] },
      data: data as never,
    });
    res.json(parcel);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/verify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parcel = await prisma.parcel.update({
      where: { id: req.params['id'] },
      data: { verified: true },
    });
    res.json(parcel);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.parcel.delete({ where: { id: req.params['id'] } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;

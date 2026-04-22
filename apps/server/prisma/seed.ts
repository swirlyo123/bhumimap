import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

// --- CONFIG ---
const AREA = {
  minLat: 13.19, maxLat: 13.31,
  minLng: 77.64, maxLng: 77.76,
};

const VILLAGES: Record<string, { lat: number; lng: number; radius: number }> = {
  'Devanahalli Town':  { lat: 13.2482, lng: 77.7117, radius: 0.018 },
  'Vijayapura':        { lat: 13.2800, lng: 77.7200, radius: 0.012 },
  'Sadahalli':         { lat: 13.2200, lng: 77.6800, radius: 0.010 },
  'Budigere':          { lat: 13.2400, lng: 77.7600, radius: 0.012 },
  'Nallur':            { lat: 13.2300, lng: 77.7000, radius: 0.010 },
  'Arasanahalli':      { lat: 13.2600, lng: 77.6900, radius: 0.008 },
  'Vishwanathapura':   { lat: 13.2100, lng: 77.7300, radius: 0.008 },
  'Kannur':            { lat: 13.2700, lng: 77.7400, radius: 0.008 },
  'Yelahanka':         { lat: 13.1950, lng: 77.7000, radius: 0.010 },
  'Bagalur':           { lat: 13.2900, lng: 77.6700, radius: 0.010 },
};

const REGISTRATION_STATUS = ['Registered', 'Unregistered', 'Under Registration', 'Disputed', 'Government'];
const LAND_TYPES = ['Agricultural', 'Residential', 'Commercial', 'Industrial', 'Government'];
const LAND_USES = ['Dry', 'Wet', 'Garden', 'Plantation'];
const OWNERSHIP_TYPES = ['Khata A', 'Khata B', 'Government'];
const SOIL_TYPES = ['Red Laterite', 'Black Cotton', 'Sandy Loam', 'Clay', 'Alluvial'];
const HOBLIS = ['Devanahalli', 'Vijayapura', 'Kasaba', 'Budigere'];
const BANKS = ['SBI', 'HDFC', 'Canara Bank', 'KVG Bank', 'Karnataka Bank'];
const LANDMARKS = ['NH-44', 'BIAL Road', 'Aerospace Park', 'IT Corridor', 'Ring Road'];
const MUTATION_REASONS = ['Sale', 'Inheritance', 'Gift', 'Partition', 'Other'];
const ENCUMBRANCE_TYPES = ['Mortgage', 'Lien', 'Charge', 'Other'];

const FIRST_NAMES = ['Ramesh', 'Suresh', 'Manjunath', 'Lakshmi', 'Padma', 'Ravi', 'Priya',
  'Ganesh', 'Kavitha', 'Mohan', 'Vijaya', 'Shanta', 'Nagaraj', 'Meena', 'Krishnappa',
  'Basavaraj', 'Girish', 'Usha', 'Veena', 'Prakash', 'Anitha', 'Rajesh', 'Suma', 'Dinesh'];
const LAST_NAMES = ['Reddy', 'Gowda', 'Naidu', 'Rao', 'Murthy', 'Sharma', 'Kumar', 'Singh',
  'Patel', 'Nayak', 'Hegde', 'Shetti', 'Swamy', 'Raju', 'Shetty'];

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]!; }
function randFloat(min: number, max: number) { return Math.round((Math.random() * (max - min) + min) * 1000) / 1000; }
function randInt(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function padDate(n: number) { return String(n).padStart(2, '0'); }
function genOwner() { return `${rand(FIRST_NAMES)} ${rand(LAST_NAMES)}`; }
function genSurveyNo(base: number, sub?: number): string {
  return sub ? `${base}/${sub}` : `${base}`;
}

function makeRect(cLng: number, cLat: number, wDeg: number, hDeg: number) {
  const hw = parseFloat((wDeg / 2).toFixed(7));
  const hh = parseFloat((hDeg / 2).toFixed(7));
  const ring: [number, number][] = [
    [+(cLng - hw).toFixed(6), +(cLat - hh).toFixed(6)],
    [+(cLng + hw).toFixed(6), +(cLat - hh).toFixed(6)],
    [+(cLng + hw).toFixed(6), +(cLat + hh).toFixed(6)],
    [+(cLng - hw).toFixed(6), +(cLat + hh).toFixed(6)],
    [+(cLng - hw).toFixed(6), +(cLat - hh).toFixed(6)],
  ];
  return { type: 'MultiPolygon' as const, coordinates: [[[...ring]]] };
}

function genEncumbrances(n: number) {
  return Array.from({ length: n }, () => ({
    type: rand(ENCUMBRANCE_TYPES),
    details: `Loan against property from ${rand(BANKS)}`,
    date: `${randInt(2010, 2023)}-${padDate(randInt(1,12))}-${padDate(randInt(1,28))}`,
    party: genOwner(),
  }));
}

function genMutations(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const yr = 2015 + i;
    return {
      mutationNumber: `MUT/${yr}/${randInt(100, 9999)}`,
      date: `${yr}-${padDate(randInt(1,12))}-${padDate(randInt(1,28))}`,
      fromOwner: genOwner(),
      toOwner: genOwner(),
      reason: rand(MUTATION_REASONS),
      orderDate: `${yr}-${padDate(randInt(1,12))}-${padDate(randInt(1,28))}`,
    };
  });
}

interface ParcelSpec {
  surveyNumber: string;
  subDivision: string | null;
  village: string;
  hobli: string;
  cLng: number;
  cLat: number;
  wDeg: number;
  hDeg: number;
  registrationStatus: string;
  landType: string | null;
  ownerName: string | null;
  ownerFatherName: string | null;
  ownerAddress: string | null;
  ownershipType: string | null;
  landUse: string | null;
  soilType: string | null;
  totalAreaSqft: number;
  guidanceValue: number | null;
  encumbrances: object[];
  mutations: object[];
  confidence: number;
  verified: boolean;
  notes: string | null;
}

const specs: ParcelSpec[] = [];

// ─── ZONE 1: Dense cadastral grid around Devanahalli Town ────────────────────
// 12x10 = 120 plots, mix of types
{
  const ROWS = 12, COLS = 10;
  const CELL_W = 0.0014, CELL_H = 0.0014; // cell with road gap
  const PLOT_W = 0.0011, PLOT_H = 0.0011; // actual plot (gap = road ~33m)
  const startLng = 77.7000, startLat = 13.2370;
  let surveyBase = 10;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cLat = startLat + r * CELL_H + CELL_H / 2;
      const cLng = startLng + c * CELL_W + CELL_W / 2;
      const sq = surveyBase + r * COLS + c;
      const roll = Math.random();
      const regStatus =
        roll < 0.55 ? 'Registered' :
        roll < 0.72 ? 'Unregistered' :
        roll < 0.83 ? 'Under Registration' :
        roll < 0.91 ? 'Government' : 'Disputed';

      const landType =
        regStatus === 'Government' ? 'Government' :
        regStatus === 'Unregistered' ? null :
        rand(['Residential', 'Residential', 'Commercial', 'Agricultural']);

      const sqft = randInt(2000, 12000);
      specs.push({
        surveyNumber: genSurveyNo(sq, randInt(1, 4)),
        subDivision: Math.random() > 0.6 ? String(randInt(1, 3)) : null,
        village: 'Devanahalli Town',
        hobli: 'Devanahalli',
        cLng, cLat, wDeg: PLOT_W, hDeg: PLOT_H,
        registrationStatus: regStatus,
        landType,
        ownerName: regStatus === 'Unregistered' ? null : genOwner(),
        ownerFatherName: regStatus === 'Unregistered' ? null : genOwner(),
        ownerAddress: regStatus === 'Unregistered' ? null :
          `${randInt(1, 500)}, Devanahalli Town, Bangalore Rural - ${randInt(562110, 562120)}`,
        ownershipType: regStatus === 'Registered' ? rand(OWNERSHIP_TYPES) : null,
        landUse: regStatus === 'Unregistered' ? null : rand(LAND_USES),
        soilType: rand(SOIL_TYPES),
        totalAreaSqft: sqft,
        guidanceValue: regStatus === 'Registered' ? randFloat(800, 5000) : null,
        encumbrances: Math.random() > 0.7 ? genEncumbrances(1) : [],
        mutations: Math.random() > 0.5 ? genMutations(randInt(1, 2)) : [],
        confidence: regStatus === 'Registered' ? randFloat(0.78, 1.0) : randFloat(0.3, 0.6),
        verified: regStatus === 'Registered' && Math.random() > 0.45,
        notes: Math.random() > 0.75 ? `Near ${rand(LANDMARKS)}` : null,
      });
    }
  }
}

// ─── ZONE 2: Village clusters ──────────────────────────────────────────────
{
  const villageGrid: Array<{ village: string; rows: number; cols: number; startLat: number; startLng: number; plotW: number; plotH: number }> = [
    { village: 'Vijayapura',      rows: 4, cols: 5, startLat: 13.2750, startLng: 77.7150, plotW: 0.0015, plotH: 0.0015 },
    { village: 'Sadahalli',       rows: 3, cols: 4, startLat: 13.2160, startLng: 77.6760, plotW: 0.0016, plotH: 0.0016 },
    { village: 'Budigere',        rows: 4, cols: 5, startLat: 13.2340, startLng: 77.7550, plotW: 0.0015, plotH: 0.0015 },
    { village: 'Nallur',          rows: 3, cols: 4, startLat: 13.2250, startLng: 77.6960, plotW: 0.0016, plotH: 0.0016 },
    { village: 'Arasanahalli',    rows: 3, cols: 3, startLat: 13.2560, startLng: 77.6870, plotW: 0.0014, plotH: 0.0014 },
    { village: 'Vishwanathapura', rows: 3, cols: 3, startLat: 13.2060, startLng: 77.7270, plotW: 0.0014, plotH: 0.0014 },
    { village: 'Kannur',          rows: 3, cols: 4, startLat: 13.2660, startLng: 77.7360, plotW: 0.0015, plotH: 0.0015 },
    { village: 'Yelahanka',       rows: 4, cols: 5, startLat: 13.1910, startLng: 77.6950, plotW: 0.0015, plotH: 0.0015 },
    { village: 'Bagalur',         rows: 3, cols: 4, startLat: 13.2860, startLng: 77.6660, plotW: 0.0016, plotH: 0.0016 },
  ];

  let surveyBase = 200;
  for (const vg of villageGrid) {
    for (let r = 0; r < vg.rows; r++) {
      for (let c = 0; c < vg.cols; c++) {
        const cLat = vg.startLat + r * (vg.plotH + 0.0003) + vg.plotH / 2;
        const cLng = vg.startLng + c * (vg.plotW + 0.0003) + vg.plotW / 2;
        const sq = surveyBase++;
        const roll = Math.random();
        const regStatus =
          roll < 0.60 ? 'Registered' :
          roll < 0.75 ? 'Unregistered' :
          roll < 0.87 ? 'Under Registration' :
          roll < 0.94 ? 'Government' : 'Disputed';

        const sqft = randInt(5000, 40000);
        specs.push({
          surveyNumber: genSurveyNo(sq, Math.random() > 0.5 ? randInt(1, 4) : undefined),
          subDivision: null,
          village: vg.village,
          hobli: rand(HOBLIS),
          cLng, cLat, wDeg: vg.plotW, hDeg: vg.plotH,
          registrationStatus: regStatus,
          landType:
            regStatus === 'Government' ? 'Government' :
            regStatus === 'Unregistered' ? null :
            rand(['Agricultural', 'Agricultural', 'Residential', 'Commercial']),
          ownerName: regStatus === 'Unregistered' ? null : genOwner(),
          ownerFatherName: regStatus === 'Unregistered' ? null : genOwner(),
          ownerAddress: regStatus === 'Unregistered' ? null :
            `${randInt(1,200)}, ${vg.village}, Devanahalli, Bangalore - ${randInt(562100,562150)}`,
          ownershipType: regStatus === 'Registered' ? rand(OWNERSHIP_TYPES) : null,
          landUse: rand(LAND_USES),
          soilType: rand(SOIL_TYPES),
          totalAreaSqft: sqft,
          guidanceValue: regStatus === 'Registered' ? randFloat(300, 3000) : null,
          encumbrances: Math.random() > 0.65 ? genEncumbrances(randInt(1, 2)) : [],
          mutations: Math.random() > 0.5 ? genMutations(randInt(1, 3)) : [],
          confidence: regStatus === 'Registered' ? randFloat(0.72, 1.0) : randFloat(0.2, 0.55),
          verified: regStatus === 'Registered' && Math.random() > 0.5,
          notes: null,
        });
      }
    }
  }
}

// ─── ZONE 3: Large agricultural plots (outskirts) ─────────────────────────
{
  const agriPlots = [
    { cLat: 13.2050, cLng: 77.6600, w: 0.0040, h: 0.0035 },
    { cLat: 13.2050, cLng: 77.6640, w: 0.0040, h: 0.0035 },
    { cLat: 13.2050, cLng: 77.6680, w: 0.0040, h: 0.0035 },
    { cLat: 13.2900, cLng: 77.7300, w: 0.0040, h: 0.0035 },
    { cLat: 13.2900, cLng: 77.7340, w: 0.0040, h: 0.0035 },
    { cLat: 13.2950, cLng: 77.6800, w: 0.0045, h: 0.0040 },
    { cLat: 13.2950, cLng: 77.6845, w: 0.0045, h: 0.0040 },
    { cLat: 13.1950, cLng: 77.7500, w: 0.0040, h: 0.0035 },
    { cLat: 13.1950, cLng: 77.7540, w: 0.0040, h: 0.0035 },
    { cLat: 13.1950, cLng: 77.7580, w: 0.0040, h: 0.0035 },
    { cLat: 13.2700, cLng: 77.6550, w: 0.0050, h: 0.0045 },
    { cLat: 13.2750, cLng: 77.6550, w: 0.0050, h: 0.0045 },
    { cLat: 13.2350, cLng: 77.7700, w: 0.0045, h: 0.0040 },
    { cLat: 13.2395, cLng: 77.7700, w: 0.0045, h: 0.0040 },
    { cLat: 13.2200, cLng: 77.6450, w: 0.0050, h: 0.0045 },
    { cLat: 13.2250, cLng: 77.6450, w: 0.0050, h: 0.0045 },
  ];

  let surveyBase = 350;
  for (const p of agriPlots) {
    const sq = surveyBase++;
    const regStatus = Math.random() > 0.35 ? 'Registered' : 'Unregistered';
    const sqft = Math.round((p.w * p.h * 111000 * 108000));
    specs.push({
      surveyNumber: genSurveyNo(sq),
      subDivision: null,
      village: rand(Object.keys(VILLAGES)),
      hobli: rand(HOBLIS),
      cLng: p.cLng, cLat: p.cLat, wDeg: p.w, hDeg: p.h,
      registrationStatus: regStatus,
      landType: regStatus === 'Registered' ? 'Agricultural' : null,
      ownerName: regStatus === 'Registered' ? genOwner() : null,
      ownerFatherName: regStatus === 'Registered' ? genOwner() : null,
      ownerAddress: null,
      ownershipType: regStatus === 'Registered' ? rand(OWNERSHIP_TYPES) : null,
      landUse: rand(['Dry', 'Wet', 'Garden']),
      soilType: rand(SOIL_TYPES),
      totalAreaSqft: sqft,
      guidanceValue: regStatus === 'Registered' ? randFloat(100, 600) : null,
      encumbrances: [],
      mutations: Math.random() > 0.6 ? genMutations(1) : [],
      confidence: regStatus === 'Registered' ? randFloat(0.70, 0.95) : randFloat(0.2, 0.5),
      verified: regStatus === 'Registered' && Math.random() > 0.6,
      notes: null,
    });
  }
}

// ─── SEED ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Seeding ${specs.length} parcels...`);

  // Ensure extensions + columns
  await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS postgis`;
  await prisma.$executeRaw`ALTER TABLE parcels ADD COLUMN IF NOT EXISTS geometry geometry(MultiPolygon, 4326)`;
  await prisma.$executeRaw`ALTER TABLE parcels ADD COLUMN IF NOT EXISTS centroid geometry(Point, 4326)`;
  await prisma.$executeRaw`ALTER TABLE parcels ADD COLUMN IF NOT EXISTS registration_status text DEFAULT 'Registered'`;
  await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS idx_parcels_geometry ON parcels USING GIST (geometry)`;
  await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS idx_parcels_centroid ON parcels USING GIST (centroid)`;

  await prisma.parcel.deleteMany({});

  let ok = 0, fail = 0;
  for (const s of specs) {
    try {
      const p = await prisma.parcel.create({
        data: {
          surveyNumber: s.surveyNumber,
          subDivision: s.subDivision,
          village: s.village,
          hobli: s.hobli,
          taluk: 'Devanahalli',
          district: 'Bangalore Urban',
          ownerName: s.ownerName,
          ownerFatherName: s.ownerFatherName,
          ownerAddress: s.ownerAddress,
          ownershipType: s.ownershipType,
          totalAreaAcres: +(s.totalAreaSqft / 43560).toFixed(3),
          totalAreaGuntas: +(s.totalAreaSqft / 1089).toFixed(1),
          totalAreaSqft: s.totalAreaSqft,
          landType: s.landType,
          landUse: s.landUse,
          soilType: s.soilType,
          guidanceValue: s.guidanceValue,
          encumbrances: s.encumbrances as never,
          mutations: s.mutations as never,
          confidence: s.confidence,
          verified: s.verified,
          dataSource: 'seed',
          notes: s.notes,
        },
      });

      const geom = makeRect(s.cLng, s.cLat, s.wDeg, s.hDeg);
      await prisma.$executeRaw`
        UPDATE parcels SET
          geometry = ST_GeomFromGeoJSON(${JSON.stringify(geom)}),
          centroid = ST_Centroid(ST_GeomFromGeoJSON(${JSON.stringify(geom)})),
          registration_status = ${s.registrationStatus}
        WHERE id = ${p.id}
      `;
      ok++;
    } catch (e) {
      fail++;
      if (fail <= 3) console.error(`Failed: ${s.surveyNumber} – ${e instanceof Error ? e.message.slice(0,80) : e}`);
    }
  }

  console.log(`Done: ${ok} seeded, ${fail} failed`);

  // Summary
  const total = await prisma.parcel.count();
  const regs = await prisma.$queryRaw<Array<{registration_status: string; count: bigint}>>`
    SELECT registration_status, COUNT(*) FROM parcels GROUP BY registration_status ORDER BY count DESC
  `;
  console.log(`Total in DB: ${total}`);
  regs.forEach(r => console.log(`  ${r.registration_status}: ${r.count}`));
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

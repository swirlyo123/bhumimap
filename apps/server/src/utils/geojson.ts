export function makePoint(lng: number, lat: number): string {
  return `ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)`;
}

export function makeEnvelope(west: number, south: number, east: number, north: number): string {
  return `ST_MakeEnvelope(${west}, ${south}, ${east}, ${north}, 4326)`;
}

export function acresFromSqft(sqft: number): number {
  return sqft / 43560;
}

export function guntasFromSqft(sqft: number): number {
  return sqft / 1089;
}

export function sqftFromAcres(acres: number): number {
  return acres * 43560;
}

export function sqftFromGuntas(guntas: number): number {
  return guntas * 1089;
}

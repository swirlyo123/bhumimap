export type LandType = 'Agricultural' | 'Residential' | 'Commercial' | 'Industrial' | 'Government' | 'Unknown';
export type LandUse = 'Dry' | 'Wet' | 'Garden' | 'Plantation';
export type OwnershipType = 'Khata A' | 'Khata B' | 'Government';
export type UploadStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type DocumentType = 'RTC' | 'MutationRegister' | 'EncumbranceCertificate' | 'SaleDeed' | 'KhataExtract' | 'SurveyMap' | 'Other';

export interface Encumbrance {
  type: 'Mortgage' | 'Lien' | 'Charge' | 'Other';
  details: string;
  date: string | null;
  party: string | null;
}

export interface Mutation {
  mutationNumber: string;
  date: string | null;
  fromOwner: string;
  toOwner: string;
  reason: 'Sale' | 'Inheritance' | 'Gift' | 'Partition' | 'Other';
  orderDate: string | null;
}

export interface BoundaryDescription {
  north: string | null;
  south: string | null;
  east: string | null;
  west: string | null;
}

export interface Parcel {
  id: string;
  surveyNumber: string;
  subDivision: string | null;
  village: string;
  hobli: string | null;
  taluk: string;
  district: string;
  state: string;
  ownerName: string | null;
  ownerFatherName: string | null;
  ownerAddress: string | null;
  ownershipType: string | null;
  totalAreaAcres: number | null;
  totalAreaGuntas: number | null;
  totalAreaSqft: number | null;
  landType: string | null;
  landUse: string | null;
  soilType: string | null;
  assessmentNumber: string | null;
  phaniNumber: string | null;
  annualRent: number | null;
  cess: number | null;
  guidanceValue: number | null;
  encumbrances: Encumbrance[] | null;
  mutations: Mutation[] | null;
  courtCases: unknown | null;
  dataSource: string | null;
  confidence: number | null;
  verified: boolean;
  notes: string | null;
  registrationStatus: string | null;
  geometry?: GeoJSONGeometry | null;
  centroid?: GeoJSONPoint | null;
  createdAt: string;
  updatedAt: string;
}

export interface GeoJSONGeometry {
  type: string;
  coordinates: unknown;
}

export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface ParcelFeature {
  type: 'Feature';
  id: string;
  geometry: GeoJSONGeometry;
  properties: Partial<Parcel>;
}

export interface Upload {
  id: string;
  fileName: string;
  fileType: string;
  filePath: string;
  fileSize: number;
  status: UploadStatus;
  processingLog: ProcessingLogEntry[] | null;
  extractedData: ExtractedData | null;
  errorMessage: string | null;
  parcelsCreated: number;
  parcelsUpdated: number;
  documentType: DocumentType | null;
  villageName: string | null;
  notes: string | null;
  processedAt: string | null;
  createdAt: string;
}

export interface ProcessingLogEntry {
  timestamp: string;
  step: string;
  message: string;
  level: 'info' | 'warn' | 'error' | 'success';
}

export interface ExtractedData {
  documentType: DocumentType;
  extractionConfidence: number;
  parcels: ExtractedParcel[];
}

export interface ExtractedParcel {
  surveyNumber: string;
  subDivision: string | null;
  village: string;
  hobli: string | null;
  taluk: string;
  district: string;
  ownerName: string | null;
  ownerFatherName: string | null;
  ownerAddress: string | null;
  ownershipType: string | null;
  totalAreaAcres: number | null;
  totalAreaGuntas: number | null;
  totalAreaSqft: number | null;
  landType: string | null;
  landUse: string | null;
  soilType: string | null;
  assessmentNumber: string | null;
  phaniNumber: string | null;
  annualRent: number | null;
  cess: number | null;
  guidanceValue: number | null;
  encumbrances: Encumbrance[];
  mutations: Mutation[];
  boundaryDescription: BoundaryDescription;
  neighboringSurveyNumbers: string[];
  notes: string;
}

export interface Stats {
  totalParcels: number;
  verifiedParcels: number;
  totalUploads: number;
  pendingUploads: number;
  parcelsByVillage: Record<string, number>;
  parcelsByLandType: Record<string, number>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

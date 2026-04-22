export const DEVANAHALLI_CENTER: [number, number] = [77.7117, 13.2482];
export const DEFAULT_ZOOM = 12;

export const LAND_TYPE_COLORS: Record<string, string> = {
  Agricultural: '#4CAF50',
  Residential: '#2196F3',
  Commercial: '#FF9800',
  Government: '#9C27B0',
  Industrial: '#795548',
  Unknown: '#78909C',
};

export const DEVANAHALLI_VILLAGES = [
  'Devanahalli Town',
  'Vijayapura',
  'Sadahalli',
  'Budigere',
  'Nallur',
  'Arasanahalli',
  'Vishwanathapura',
  'Kannur',
  'Yelahanka',
  'Bagalur',
  'Kodigehalli',
  'Hunsemaranahalli',
  'Rajanukunte',
  'Doddajala',
  'Thindlu',
];

export const DOCUMENT_TYPES = [
  { value: 'RTC', label: 'RTC Record' },
  { value: 'MutationRegister', label: 'Mutation Register' },
  { value: 'EncumbranceCertificate', label: 'Encumbrance Certificate' },
  { value: 'SaleDeed', label: 'Sale Deed' },
  { value: 'KhataExtract', label: 'Khata Extract' },
  { value: 'SurveyMap', label: 'Survey Map' },
  { value: 'Other', label: 'Other' },
] as const;

export const LAND_TYPES = ['Agricultural', 'Residential', 'Commercial', 'Industrial', 'Government'] as const;
export const LAND_USES = ['Dry', 'Wet', 'Garden', 'Plantation'] as const;
export const OWNERSHIP_TYPES = ['Khata A', 'Khata B', 'Government'] as const;

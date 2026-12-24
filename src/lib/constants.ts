import type { CivicCategory, LanguageMeta, ReportStatus, SeverityLevel } from '@/types/civic';

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', speechLang: 'en-US', fontClass: 'font-sans' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', speechLang: 'ar-AE', fontClass: 'font-arabic' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', speechLang: 'hi-IN', fontClass: 'font-devanagari' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', speechLang: 'ur-PK', fontClass: 'font-arabic' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', speechLang: 'ml-IN', fontClass: 'font-malayalam' },
  { code: 'fil', name: 'Filipino', nativeName: 'Filipino', dir: 'ltr', speechLang: 'fil-PH', fontClass: 'font-sans' },
];

export const CIVIC_CATEGORIES: CivicCategory[] = [
  'Road damage and potholes',
  'Garbage and illegal dumping',
  'Broken streetlights',
  'Water leakage',
  'Drainage and flooding',
  'Damaged public infrastructure',
  'Traffic sign and signal damage',
  'Environmental pollution',
  'Fallen trees and obstructions',
  'Other civic issues',
];

export const SEVERITY_LEVELS: SeverityLevel[] = ['Low', 'Medium', 'High', 'Critical'];

export const REPORT_STATUSES: ReportStatus[] = [
  'Draft',
  'Submitted to CivicCare',
  'Referral recommended',
  'Citizen referred',
  'Under review',
  'Resolved',
  'Closed',
];

export const DUBAI_AREAS: { name: string; lat: number; lng: number }[] = [
  { name: 'Al Karama', lat: 25.2415, lng: 55.3025 },
  { name: 'Deira', lat: 25.2712, lng: 55.3075 },
  { name: 'Bur Dubai', lat: 25.2532, lng: 55.2932 },
  { name: 'Business Bay', lat: 25.1865, lng: 55.2744 },
  { name: 'Downtown Dubai', lat: 25.1972, lng: 55.2744 },
  { name: 'Jumeirah', lat: 25.2116, lng: 55.2493 },
  { name: 'Al Barsha', lat: 25.1128, lng: 55.2007 },
  { name: 'Dubai Marina', lat: 25.0805, lng: 55.1403 },
  { name: 'Al Quoz', lat: 25.1449, lng: 55.2319 },
  { name: 'Al Nahda', lat: 25.2869, lng: 55.3688 },
  { name: 'Mirdif', lat: 25.2177, lng: 55.4178 },
  { name: 'International City', lat: 25.1667, lng: 55.4083 },
];

export const DUBAI_CENTER = { lat: 25.2048, lng: 55.2708 };

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const PRIORITY_WEIGHTS = {
  severity: 0.35,
  publicSafety: 0.25,
  communityImpact: 0.2,
  timeSensitivity: 0.1,
  corroboration: 0.1,
} as const;

export const LOW_CONFIDENCE_THRESHOLD = 0.65;

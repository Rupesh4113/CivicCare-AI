import { z } from 'zod';
import { CIVIC_CATEGORIES, REPORT_STATUSES, SEVERITY_LEVELS } from '@/lib/constants';

export const LanguageSchema = z.enum(['en', 'ar', 'hi', 'ur', 'ml', 'fil']);
export const CategorySchema = z.enum(CIVIC_CATEGORIES as [string, ...string[]]);
export const SeveritySchema = z.enum(SEVERITY_LEVELS as [string, ...string[]]);
export const StatusSchema = z.enum(REPORT_STATUSES as [string, ...string[]]);

export const AnalyzeImageSchema = z.object({
  fileName: z.string().max(255).optional(),
  mimeType: z.string().max(100).optional(),
  sizeBytes: z.number().int().min(0).max(10 * 1024 * 1024).optional(),
  imageBase64: z.string().max(12_000_000).optional(),
  descriptionHint: z.string().max(2000).optional(),
});

export const TranslateSchema = z.object({
  text: z.string().min(1).max(3000),
  sourceLanguage: LanguageSchema.optional(),
});

export const ClassifySchema = z.object({
  description: z.string().min(3).max(3000),
  language: LanguageSchema.optional(),
  fileName: z.string().max(255).optional(),
  mimeType: z.string().max(100).optional(),
  sizeBytes: z.number().int().min(0).max(10 * 1024 * 1024).optional(),
  imageBase64: z.string().max(12_000_000).optional(),
  latitude: z.number().min(-90).max(90).default(25.2048),
  longitude: z.number().min(-180).max(180).default(55.2708),
  area: z.string().min(1).max(120).default('Dubai, UAE'),
});

export const DetectDuplicatesSchema = z.object({
  category: CategorySchema,
  description: z.string().min(2).max(3000),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const ChatSchema = z.object({
  message: z.string().min(1).max(2000),
  language: LanguageSchema.default('en'),
  area: z.string().max(120).optional(),
  hasImage: z.boolean().optional(),
  imageBase64: z.string().max(12_000_000).optional(),
});

export const RoutingRecommendSchema = z.object({
  category: CategorySchema,
  severity: SeveritySchema.default('Medium'),
  area: z.string().max(120).default('Dubai, UAE'),
});

export const CreateReportSchema = z.object({
  originalDescription: z.string().min(5).max(3000),
  translatedDescription: z.string().min(3).max(3000).optional(),
  originalLanguage: LanguageSchema.default('en'),
  category: CategorySchema,
  subcategory: z.string().max(120).default('General'),
  severity: SeveritySchema,
  confidenceScore: z.number().min(0).max(1).default(0.8),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  area: z.string().min(1).max(120),
  imageUrl: z.string().max(12_000_000).nullable().optional(),
  isAnonymous: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  supportExistingReportId: z.string().optional(),
});

export const UpdateReportSchema = z.object({
  status: StatusSchema.optional(),
  category: CategorySchema.optional(),
  severity: SeveritySchema.optional(),
  requiresHumanReview: z.boolean().optional(),
  corroborate: z.boolean().optional(),
  notes: z.string().max(500).optional(),
});

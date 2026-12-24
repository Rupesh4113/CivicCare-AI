export type SupportedLanguage = 'en' | 'ar' | 'hi' | 'ur' | 'ml' | 'fil';

export type CivicCategory =
  | 'Road damage and potholes'
  | 'Garbage and illegal dumping'
  | 'Broken streetlights'
  | 'Water leakage'
  | 'Drainage and flooding'
  | 'Damaged public infrastructure'
  | 'Traffic sign and signal damage'
  | 'Environmental pollution'
  | 'Fallen trees and obstructions'
  | 'Other civic issues';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ReportStatus =
  | 'Draft'
  | 'Submitted to CivicCare'
  | 'Referral recommended'
  | 'Citizen referred'
  | 'Under review'
  | 'Resolved'
  | 'Closed';

export type VerificationStatus = 'verified_outcome' | 'estimated_benefit' | 'demo_data';

export type UserRole = 'citizen' | 'moderator' | 'admin';

export interface LanguageMeta {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  speechLang: string;
  fontClass: string;
}

export interface PriorityBreakdown {
  severityScore: number; // 0-100 raw component
  publicSafetyImpact: number; // 0-100 raw component
  affectedCommunityImpact: number; // 0-100 raw component
  timeSensitivity: number; // 0-100 raw component
  corroborationScore: number; // 0-100 raw component
  weightedTotal: number; // 0-100 normalized
  level: SeverityLevel;
  weights: {
    severity: number;
    publicSafety: number;
    communityImpact: number;
    timeSensitivity: number;
    corroboration: number;
  };
  disclaimer: string;
}

export interface ImageAnalysisResult {
  suitable: boolean;
  rejectionReason?: string;
  categoryPrediction: CivicCategory;
  subcategory: string;
  confidence: number; // 0-1
  severity: SeverityLevel;
  severityReason: string;
  visibleEvidence: string[];
  explanation: string;
  recommendedAction: string;
  requiresConfirmation: boolean;
  modelName: string;
  modelVersion: string;
  mode: 'external_inference' | 'local_fallback';
  limitationsNote: string;
}

export interface DuplicateCandidate {
  similarReportId: string;
  reportNumber: string;
  category: CivicCategory;
  area: string;
  summary: string;
  similarityScore: number; // 0-1
  distanceMeters: number;
  status: ReportStatus;
  corroborationCount: number;
  reviewStatus: 'pending' | 'confirmed_duplicate' | 'distinct' | 'supported';
}

export interface AuthorityEntry {
  id: string;
  authorityName: string;
  category: string;
  serviceArea: string;
  contactNumber: string;
  officialUrl: string;
  referralInstructions: string;
  verifiedAt: string;
  isActive: boolean;
}

export interface RoutingRecommendation {
  primaryAuthority: AuthorityEntry;
  secondaryAuthority?: AuthorityEntry;
  reason: string;
  isEmergencySafetyNote: boolean;
  distinctionNotice: string;
}

export interface ReportStatusHistoryItem {
  id: string;
  reportId: string;
  previousStatus: ReportStatus | null;
  newStatus: ReportStatus;
  updatedBy: string;
  notes: string;
  createdAt: string;
}

export interface ImpactMetricItem {
  id: string;
  reportId: string;
  metricType:
    | 'residents_benefiting'
    | 'waste_removed_kg'
    | 'water_saved_liters'
    | 'hazards_addressed'
    | 'response_time_hours_saved';
  metricValue: number;
  unit: string;
  calculationMethod: string;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface CivicReport {
  id: string;
  reportNumber: string;
  userId: string | null;
  isAnonymous: boolean;
  originalDescription: string;
  translatedDescription: string;
  originalLanguage: SupportedLanguage;
  category: CivicCategory;
  subcategory: string;
  severity: SeverityLevel;
  priorityScore: number;
  priorityLevel: SeverityLevel;
  priorityBreakdown?: PriorityBreakdown;
  confidenceScore: number;
  latitude: number;
  longitude: number;
  area: string;
  imageUrl: string | null;
  status: ReportStatus;
  requiresHumanReview: boolean;
  corroborationCount: number;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  analysis?: ImageAnalysisResult;
  recommendedAuthority?: AuthorityEntry;
  routingReason?: string;
  duplicateCandidates?: DuplicateCandidate[];
  statusHistory?: ReportStatusHistoryItem[];
  impactMetrics?: ImpactMetricItem[];
}

export interface AgentStepResult<T = unknown> {
  agent: string;
  status: 'ok' | 'fallback' | 'review_required' | 'error';
  confidence: number;
  reasoning: string;
  data: T;
  errors: string[];
}

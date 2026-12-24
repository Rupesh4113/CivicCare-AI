import fs from 'fs';
import os from 'os';
import path from 'path';
import type {
  AuthorityEntry,
  CivicCategory,
  CivicReport,
  ReportStatus,
  SeverityLevel,
} from '@/types/civic';
import { VERIFIED_DUBAI_AUTHORITIES } from '@/lib/db/authorities';
import { createDemoSeedReports } from '@/lib/db/demo-seed';
import { getSupabaseServerClient } from '@/lib/db/supabase-client';

interface LocalDatabase {
  reports: CivicReport[];
  authorities: AuthorityEntry[];
}

const DATA_DIR =
  process.env.CIVICCARE_DATA_DIR ||
  process.env.RAILWAY_VOLUME_MOUNT_PATH ||
  os.tmpdir();
const DATA_FILE = path.join(DATA_DIR, 'civiccare-db.json');

let memoryCache: LocalDatabase | null = null;

function initLocalDb(): LocalDatabase {
  if (memoryCache) return memoryCache;

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (Array.isArray(parsed.reports) && Array.isArray(parsed.authorities)) {
        memoryCache = parsed;
        return memoryCache;
      }
    }
  } catch {
    // Fall through to seed creation
  }

  memoryCache = {
    reports: createDemoSeedReports(),
    authorities: [...VERIFIED_DUBAI_AUTHORITIES],
  };
  saveLocalDb(memoryCache);
  return memoryCache;
}

function saveLocalDb(db: LocalDatabase): void {
  memoryCache = db;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // In-memory cache remains active if filesystem is read-only
  }
}

export interface ReportFilter {
  category?: string;
  priority?: string;
  area?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  includeDemo?: boolean;
}

export async function listReports(filter: ReportFilter = {}): Promise<CivicReport[]> {
  const supabase = getSupabaseServerClient();
  let reports: CivicReport[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from('civic_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      reports = data.map(mapSupabaseRowToReport);
    }
  }

  if (reports.length === 0) {
    const db = initLocalDb();
    reports = [...db.reports];
  }

  return reports
    .filter((r) => {
      if (filter.includeDemo === false && r.isDemo) return false;
      if (filter.category && filter.category !== 'all' && r.category !== filter.category) return false;
      if (filter.priority && filter.priority !== 'all' && r.priorityLevel !== filter.priority) return false;
      if (filter.area && filter.area !== 'all' && r.area !== filter.area) return false;
      if (filter.status && filter.status !== 'all' && r.status !== filter.status) return false;
      if (filter.dateFrom && new Date(r.createdAt) < new Date(filter.dateFrom)) return false;
      if (filter.dateTo && new Date(r.createdAt) > new Date(filter.dateTo)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getReportById(idOrNumber: string): Promise<CivicReport | null> {
  const reports = await listReports();
  return reports.find((r) => r.id === idOrNumber || r.reportNumber === idOrNumber) ?? null;
}

export async function createReport(report: CivicReport): Promise<CivicReport> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from('civic_reports').insert({
      id: report.id,
      report_number: report.reportNumber,
      user_id: report.userId,
      original_description: report.originalDescription,
      translated_description: report.translatedDescription,
      original_language: report.originalLanguage,
      category: report.category,
      subcategory: report.subcategory,
      severity: report.severity,
      priority_score: report.priorityScore,
      priority_level: report.priorityLevel,
      confidence_score: report.confidenceScore,
      latitude: report.latitude,
      longitude: report.longitude,
      area: report.area,
      image_url: report.imageUrl,
      status: report.status,
      requires_human_review: report.requiresHumanReview,
      corroboration_count: report.corroborationCount,
      is_demo: report.isDemo,
    });
    if (!error && report.analysis) {
      await supabase.from('report_analysis').insert({
        report_id: report.id,
        model_name: report.analysis.modelName,
        model_version: report.analysis.modelVersion,
        detected_objects: report.analysis.visibleEvidence,
        category_prediction: report.analysis.categoryPrediction,
        confidence: report.analysis.confidence,
        severity_reason: report.analysis.severityReason,
        explanation: report.analysis.explanation,
      });
    }
  }

  const db = initLocalDb();
  db.reports = [report, ...db.reports];
  saveLocalDb(db);
  return report;
}

export async function updateReport(
  id: string,
  patch: {
    status?: ReportStatus;
    category?: CivicCategory;
    severity?: SeverityLevel;
    priorityScore?: number;
    priorityLevel?: SeverityLevel;
    requiresHumanReview?: boolean;
    corroborationCount?: number;
    notes?: string;
    updatedBy?: string;
  }
): Promise<CivicReport | null> {
  const db = initLocalDb();
  const idx = db.reports.findIndex((r) => r.id === id || r.reportNumber === id);
  if (idx === -1) return null;

  const existing = db.reports[idx];
  const now = new Date().toISOString();
  const previousStatus = existing.status;
  const nextStatus = patch.status ?? existing.status;

  const updated: CivicReport = {
    ...existing,
    status: nextStatus,
    category: patch.category ?? existing.category,
    severity: patch.severity ?? existing.severity,
    priorityScore: patch.priorityScore ?? existing.priorityScore,
    priorityLevel: patch.priorityLevel ?? existing.priorityLevel,
    requiresHumanReview: patch.requiresHumanReview ?? existing.requiresHumanReview,
    corroborationCount: patch.corroborationCount ?? existing.corroborationCount,
    updatedAt: now,
    resolvedAt:
      nextStatus === 'Resolved' && !existing.resolvedAt ? now : existing.resolvedAt,
    statusHistory: [
      ...(existing.statusHistory ?? []),
      {
        id: `hist-${Date.now()}`,
        reportId: existing.id,
        previousStatus,
        newStatus: nextStatus,
        updatedBy: patch.updatedBy ?? 'System',
        notes: patch.notes ?? `Updated report (${nextStatus})`,
        createdAt: now,
      },
    ],
  };

  db.reports[idx] = updated;
  saveLocalDb(db);

  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase
      .from('civic_reports')
      .update({
        status: updated.status,
        category: updated.category,
        severity: updated.severity,
        priority_score: updated.priorityScore,
        priority_level: updated.priorityLevel,
        requires_human_review: updated.requiresHumanReview,
        corroboration_count: updated.corroborationCount,
        resolved_at: updated.resolvedAt,
      })
      .eq('id', updated.id);
  }

  return updated;
}

export async function listAuthorities(): Promise<AuthorityEntry[]> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('authority_directory')
      .select('*')
      .eq('is_active', true);
    if (!error && data && data.length > 0) {
      return data.map((row) => ({
        id: row.id,
        authorityName: row.authority_name,
        category: row.category,
        serviceArea: row.service_area,
        contactNumber: row.contact_number,
        officialUrl: row.official_url,
        referralInstructions: row.referral_instructions,
        verifiedAt: row.verified_at,
        isActive: row.is_active,
      }));
    }
  }
  const db = initLocalDb();
  return db.authorities;
}

export async function resetDemoData(): Promise<{ count: number }> {
  const fresh = createDemoSeedReports();
  const db = initLocalDb();
  const nonDemo = db.reports.filter((r) => !r.isDemo);
  db.reports = [...nonDemo, ...fresh];
  db.authorities = [...VERIFIED_DUBAI_AUTHORITIES];
  saveLocalDb(db);
  return { count: fresh.length };
}

export function generateReportNumber(existingCount: number): string {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 101).padStart(4, '0');
  const rand = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `CC-DXB-${year}-${seq}${rand}`;
}

function mapSupabaseRowToReport(row: Record<string, unknown>): CivicReport {
  return {
    id: String(row.id),
    reportNumber: String(row.report_number),
    userId: row.user_id ? String(row.user_id) : null,
    isAnonymous: !row.user_id,
    originalDescription: String(row.original_description),
    translatedDescription: String(row.translated_description),
    originalLanguage: row.original_language as CivicReport['originalLanguage'],
    category: row.category as CivicCategory,
    subcategory: String(row.subcategory ?? 'General'),
    severity: row.severity as SeverityLevel,
    priorityScore: Number(row.priority_score),
    priorityLevel: row.priority_level as SeverityLevel,
    confidenceScore: Number(row.confidence_score),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    area: String(row.area),
    imageUrl: row.image_url ? String(row.image_url) : null,
    status: row.status as ReportStatus,
    requiresHumanReview: Boolean(row.requires_human_review),
    corroborationCount: Number(row.corroboration_count ?? 1),
    isDemo: Boolean(row.is_demo),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    resolvedAt: row.resolved_at ? String(row.resolved_at) : null,
  };
}

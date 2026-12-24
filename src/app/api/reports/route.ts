import { NextRequest, NextResponse } from 'next/server';
import { calculatePriorityScore } from '@/lib/ai/classifier';
import { detectDuplicateCandidates } from '@/lib/ai/duplicates';
import { translateToNormalizedEnglish } from '@/lib/ai/language';
import { CreateReportSchema } from '@/lib/api/schemas';
import { checkRateLimit, handleApiError, sanitizeText } from '@/lib/api/security';
import { LOW_CONFIDENCE_THRESHOLD } from '@/lib/constants';
import { recommendAuthority } from '@/lib/db/authorities';
import { createReport, generateReportNumber, listReports, updateReport } from '@/lib/db/store';
import type { CivicCategory, CivicReport, SeverityLevel, SupportedLanguage } from '@/types/civic';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const reports = await listReports({
      category: sp.get('category') ?? undefined,
      priority: sp.get('priority') ?? undefined,
      area: sp.get('area') ?? undefined,
      status: sp.get('status') ?? undefined,
      dateFrom: sp.get('dateFrom') ?? undefined,
      dateTo: sp.get('dateTo') ?? undefined,
      includeDemo: sp.get('includeDemo') !== 'false',
    });

    return NextResponse.json({
      reports,
      total: reports.length,
      demoCount: reports.filter((r) => r.isDemo).length,
      liveCount: reports.filter((r) => !r.isDemo).length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const rl = checkRateLimit(req, 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded. Please try again shortly.' }, { status: 429 });
    }

    const body = await req.json();
    const parsed = CreateReportSchema.parse(body);

    // If citizen chose to support an existing report instead of creating a duplicate
    if (parsed.supportExistingReportId) {
      const existing = await listReports();
      const target = existing.find((r) => r.id === parsed.supportExistingReportId);
      if (target) {
        const nextCount = target.corroborationCount + 1;
        const priority = calculatePriorityScore({
          category: target.category,
          severity: target.severity,
          description: target.translatedDescription,
          corroborationCount: nextCount,
        });
        const updated = await updateReport(target.id, {
          corroborationCount: nextCount,
          priorityScore: priority.weightedTotal,
          priorityLevel: priority.level,
          notes: 'Citizen corroborated existing report instead of creating a duplicate.',
          updatedBy: 'Citizen Corroboration',
        });
        return NextResponse.json({ report: updated, corroborated: true }, { status: 200 });
      }
    }

    const cleanOriginal = sanitizeText(parsed.originalDescription);
    const lang = parsed.originalLanguage as SupportedLanguage;
    const translated = parsed.translatedDescription
      ? sanitizeText(parsed.translatedDescription)
      : (await translateToNormalizedEnglish(cleanOriginal, lang)).translatedText;

    const existingReports = await listReports();
    const category = parsed.category as CivicCategory;
    const severity = parsed.severity as SeverityLevel;

    const duplicates = detectDuplicateCandidates({
      category,
      description: translated,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      existingReports,
    });

    const priority = calculatePriorityScore({
      category,
      severity,
      description: translated,
      corroborationCount: 1,
    });

    const routing = recommendAuthority(category, severity, parsed.area);
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const reportNumber = generateReportNumber(existingReports.length);

    const newReport: CivicReport = {
      id,
      reportNumber,
      userId: null,
      isAnonymous: parsed.isAnonymous,
      originalDescription: cleanOriginal,
      translatedDescription: translated,
      originalLanguage: lang,
      category,
      subcategory: sanitizeText(parsed.subcategory),
      severity,
      priorityScore: priority.weightedTotal,
      priorityLevel: priority.level,
      priorityBreakdown: priority,
      confidenceScore: parsed.confidenceScore,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      area: sanitizeText(parsed.area),
      imageUrl: parsed.imageUrl ?? null,
      status: 'Referral recommended',
      requiresHumanReview:
        parsed.confidenceScore < LOW_CONFIDENCE_THRESHOLD || severity === 'Critical',
      corroborationCount: 1,
      isDemo: parsed.isDemo,
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      recommendedAuthority: routing.primaryAuthority,
      routingReason: routing.reason,
      duplicateCandidates: duplicates,
      statusHistory: [
        {
          id: `hist-${Date.now()}`,
          reportId: id,
          previousStatus: null,
          newStatus: 'Referral recommended',
          updatedBy: parsed.isAnonymous ? 'Anonymous Citizen' : 'Citizen',
          notes: `Submitted to CivicCare AI; recommended ${routing.primaryAuthority.authorityName}.`,
          createdAt: now,
        },
      ],
      impactMetrics: [
        {
          id: `imp-${Date.now()}`,
          reportId: id,
          metricType: 'residents_benefiting',
          metricValue: severity === 'Critical' ? 300 : severity === 'High' ? 150 : 50,
          unit: 'residents',
          calculationMethod: 'Estimated neighborhood block benefit pending official resolution.',
          verificationStatus: parsed.isDemo ? 'demo_data' : 'estimated_benefit',
          createdAt: now,
        },
      ],
    };

    const created = await createReport(newReport);
    return NextResponse.json({ report: created, routing }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

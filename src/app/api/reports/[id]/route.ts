import { NextRequest, NextResponse } from 'next/server';
import { calculatePriorityScore } from '@/lib/ai/classifier';
import { UpdateReportSchema } from '@/lib/api/schemas';
import { handleApiError, isAdminAuthorized, sanitizeText } from '@/lib/api/security';
import { getReportById, updateReport } from '@/lib/db/store';
import type { CivicCategory, ReportStatus, SeverityLevel } from '@/types/civic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const report = await getReportById(id);
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    return NextResponse.json({ report });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const existing = await getReportById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const body = await req.json();
    const parsed = UpdateReportSchema.parse(body);

    // Citizens may corroborate (+1) or mark "Citizen referred"; full status/category edits require Admin
    const isCitizenActionOnly =
      parsed.corroborate === true ||
      (parsed.status === 'Citizen referred' && !parsed.category && !parsed.severity);

    if (!isCitizenActionOnly && !isAdminAuthorized(req)) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin privileges are required to modify report classification or status.' },
        { status: 401 }
      );
    }

    const nextCategory = (parsed.category as CivicCategory) ?? existing.category;
    const nextSeverity = (parsed.severity as SeverityLevel) ?? existing.severity;
    const nextCorroboration = parsed.corroborate
      ? existing.corroborationCount + 1
      : existing.corroborationCount;

    const priority = calculatePriorityScore({
      category: nextCategory,
      severity: nextSeverity,
      description: existing.translatedDescription,
      corroborationCount: nextCorroboration,
    });

    const updated = await updateReport(existing.id, {
      status: parsed.status as ReportStatus | undefined,
      category: nextCategory,
      severity: nextSeverity,
      priorityScore: priority.weightedTotal,
      priorityLevel: priority.level,
      requiresHumanReview: parsed.requiresHumanReview,
      corroborationCount: nextCorroboration,
      notes: parsed.notes ? sanitizeText(parsed.notes) : undefined,
      updatedBy: isAdminAuthorized(req) ? 'Admin Moderator' : 'Citizen',
    });

    return NextResponse.json({ report: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

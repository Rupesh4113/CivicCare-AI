import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api/security';
import { listReports } from '@/lib/db/store';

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
    });

    const totalReports = reports.length;
    const openReports = reports.filter((r) => r.status !== 'Resolved' && r.status !== 'Closed').length;
    const resolvedReports = reports.filter((r) => r.status === 'Resolved' || r.status === 'Closed').length;
    const referredReports = reports.filter(
      (r) => r.status === 'Referral recommended' || r.status === 'Citizen referred'
    ).length;
    const duplicateReportsIdentified = reports.filter(
      (r) => (r.duplicateCandidates && r.duplicateCandidates.length > 0) || r.corroborationCount > 1
    ).length;

    // Average resolution time calculated ONLY from valid resolvedAt timestamps
    const resolutionHours: number[] = [];
    for (const r of reports) {
      if (r.resolvedAt && r.createdAt) {
        const diffMs = new Date(r.resolvedAt).getTime() - new Date(r.createdAt).getTime();
        if (Number.isFinite(diffMs) && diffMs >= 0) {
          resolutionHours.push(diffMs / (1000 * 60 * 60));
        }
      }
    }
    const averageResolutionHours =
      resolutionHours.length > 0
        ? Number((resolutionHours.reduce((a, b) => a + b, 0) / resolutionHours.length).toFixed(1))
        : null;

    const countBy = <T extends string>(getter: (r: (typeof reports)[number]) => T) => {
      const map: Record<string, number> = {};
      for (const r of reports) {
        const key = getter(r);
        map[key] = (map[key] ?? 0) + 1;
      }
      return Object.entries(map)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    };

    // Impact aggregation separated by provenance (Verified vs Estimated vs Demo)
    let verifiedOutcomes = 0;
    let estimatedResidentsBenefiting = 0;
    let estimatedWasteKg = 0;
    let estimatedWaterLiters = 0;
    let demoRecordsCount = 0;

    for (const r of reports) {
      if (r.isDemo) demoRecordsCount++;
      else if (r.status === 'Resolved') verifiedOutcomes++;

      for (const m of r.impactMetrics ?? []) {
        if (m.metricType === 'residents_benefiting') estimatedResidentsBenefiting += m.metricValue;
        if (m.metricType === 'waste_removed_kg') estimatedWasteKg += m.metricValue;
        if (m.metricType === 'water_saved_liters') estimatedWaterLiters += m.metricValue;
      }
    }

    return NextResponse.json({
      kpis: {
        totalReports,
        openReports,
        resolvedReports,
        referredReports,
        duplicateReportsIdentified,
        averageResolutionHours,
        validResolutionSampleSize: resolutionHours.length,
      },
      breakdowns: {
        byCategory: countBy((r) => r.category),
        byPriority: countBy((r) => r.priorityLevel),
        byLanguage: countBy((r) => r.originalLanguage.toUpperCase()),
        byArea: countBy((r) => r.area),
        byStatus: countBy((r) => r.status),
      },
      impact: {
        verifiedOutcomes,
        demoRecordsCount,
        liveRecordsCount: totalReports - demoRecordsCount,
        estimatedResidentsBenefiting,
        estimatedWasteKg,
        estimatedWaterLiters,
        estimatedHazardsAddressed: resolvedReports,
        methodologyNote:
          'Verified outcomes reflect live non-demo resolved cases only. Estimated benefits and demo records are separated and labeled transparently.',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

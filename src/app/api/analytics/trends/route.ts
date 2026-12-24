import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api/security';
import { listReports } from '@/lib/db/store';

export async function GET() {
  try {
    const reports = await listReports();
    const monthlyMap = new Map<
      string,
      { month: string; reports: number; resolved: number; corroborations: number }
    >();

    for (const r of reports) {
      const d = new Date(r.createdAt);
      const monthKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const cur = monthlyMap.get(monthKey) ?? {
        month: monthKey,
        reports: 0,
        resolved: 0,
        corroborations: 0,
      };
      cur.reports += 1;
      if (r.status === 'Resolved' || r.status === 'Closed') cur.resolved += 1;
      cur.corroborations += r.corroborationCount;
      monthlyMap.set(monthKey, cur);
    }

    const monthlyTrends = Array.from(monthlyMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month)
    );

    return NextResponse.json({ monthlyTrends });
  } catch (err) {
    return handleApiError(err);
  }
}

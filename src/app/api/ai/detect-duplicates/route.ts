import { NextRequest, NextResponse } from 'next/server';
import { detectDuplicateCandidates } from '@/lib/ai/duplicates';
import { DetectDuplicatesSchema } from '@/lib/api/schemas';
import { handleApiError, sanitizeText } from '@/lib/api/security';
import { listReports } from '@/lib/db/store';
import type { CivicCategory } from '@/types/civic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = DetectDuplicatesSchema.parse(body);
    const existingReports = await listReports();
    const candidates = detectDuplicateCandidates({
      category: parsed.category as CivicCategory,
      description: sanitizeText(parsed.description),
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      existingReports,
    });

    return NextResponse.json({
      candidates,
      count: candidates.length,
      policyNote: 'CivicCare AI never automatically discards a report solely because it resembles another report.',
    });
  } catch (err) {
    return handleApiError(err);
  }
}

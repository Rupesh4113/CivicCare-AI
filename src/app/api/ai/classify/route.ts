import { NextRequest, NextResponse } from 'next/server';
import { runCivicAgentWorkflow } from '@/lib/ai/orchestrator';
import { ClassifySchema } from '@/lib/api/schemas';
import { checkRateLimit, handleApiError, sanitizeText } from '@/lib/api/security';
import { listReports } from '@/lib/db/store';
import type { SupportedLanguage } from '@/types/civic';

export async function POST(req: NextRequest) {
  try {
    const rl = checkRateLimit(req, 40, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = ClassifySchema.parse(body);
    const existingReports = await listReports();

    const result = await runCivicAgentWorkflow({
      description: sanitizeText(parsed.description),
      language: parsed.language as SupportedLanguage | undefined,
      fileName: parsed.fileName,
      mimeType: parsed.mimeType,
      sizeBytes: parsed.sizeBytes,
      imageBase64: parsed.imageBase64,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      area: sanitizeText(parsed.area),
      existingReports,
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

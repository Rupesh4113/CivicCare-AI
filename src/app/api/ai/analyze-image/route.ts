import { NextRequest, NextResponse } from 'next/server';
import { analyzeCivicImage } from '@/lib/ai/vision';
import { AnalyzeImageSchema } from '@/lib/api/schemas';
import { checkRateLimit, handleApiError } from '@/lib/api/security';

export async function POST(req: NextRequest) {
  try {
    const rl = checkRateLimit(req, 40, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = AnalyzeImageSchema.parse(body);
    const result = await analyzeCivicImage(parsed);
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

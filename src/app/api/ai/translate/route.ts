import { NextRequest, NextResponse } from 'next/server';
import { translateToNormalizedEnglish } from '@/lib/ai/language';
import { TranslateSchema } from '@/lib/api/schemas';
import { checkRateLimit, handleApiError, sanitizeText } from '@/lib/api/security';
import type { SupportedLanguage } from '@/types/civic';

export async function POST(req: NextRequest) {
  try {
    const rl = checkRateLimit(req, 60, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = TranslateSchema.parse(body);
    const result = await translateToNormalizedEnglish(
      sanitizeText(parsed.text),
      parsed.sourceLanguage as SupportedLanguage | undefined
    );
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}

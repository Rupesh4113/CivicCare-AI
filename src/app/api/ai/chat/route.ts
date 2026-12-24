import { NextRequest, NextResponse } from 'next/server';
import { runChatAssistantTurn } from '@/lib/ai/orchestrator';
import { ChatSchema } from '@/lib/api/schemas';
import { checkRateLimit, handleApiError, sanitizeText } from '@/lib/api/security';
import { listReports } from '@/lib/db/store';
import type { SupportedLanguage } from '@/types/civic';

export async function POST(req: NextRequest) {
  try {
    const rl = checkRateLimit(req, 50, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }
    const body = await req.json();
    const parsed = ChatSchema.parse(body);
    const existingReports = await listReports();

    const response = await runChatAssistantTurn({
      message: sanitizeText(parsed.message),
      language: parsed.language as SupportedLanguage,
      area: parsed.area ? sanitizeText(parsed.area) : undefined,
      hasImage: parsed.hasImage,
      imageBase64: parsed.imageBase64,
      existingReports,
    });

    return NextResponse.json(response);
  } catch (err) {
    return handleApiError(err);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(req: NextRequest, limit = 60, windowMs = 60_000): { allowed: boolean; remaining: number } {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count };
}

export function sanitizeText(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const adminHeader = req.headers.get('x-civiccare-admin-token');
  const cookieToken = req.cookies.get('civiccare_admin')?.value;
  const expected = process.env.DEMO_ADMIN_PASSCODE || 'civiccare-admin-2026';
  return adminHeader === expected || cookieToken === expected;
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'Validation error',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
      { status: 400 }
    );
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  return NextResponse.json({ error: message }, { status: 500 });
}

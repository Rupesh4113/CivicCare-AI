import { NextRequest, NextResponse } from 'next/server';
import { RoutingRecommendSchema } from '@/lib/api/schemas';
import { handleApiError } from '@/lib/api/security';
import { recommendAuthority } from '@/lib/db/authorities';
import { listAuthorities } from '@/lib/db/store';
import type { CivicCategory, SeverityLevel } from '@/types/civic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RoutingRecommendSchema.parse(body);
    const authorities = await listAuthorities();
    const recommendation = recommendAuthority(
      parsed.category as CivicCategory,
      parsed.severity as SeverityLevel,
      parsed.area,
      authorities
    );
    return NextResponse.json(recommendation);
  } catch (err) {
    return handleApiError(err);
  }
}

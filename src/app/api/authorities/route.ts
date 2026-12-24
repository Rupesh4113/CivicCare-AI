import { NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api/security';
import { listAuthorities } from '@/lib/db/store';

export async function GET() {
  try {
    const authorities = await listAuthorities();
    return NextResponse.json({ authorities, total: authorities.length });
  } catch (err) {
    return handleApiError(err);
  }
}

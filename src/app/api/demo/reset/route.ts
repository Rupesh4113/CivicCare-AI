import { NextRequest, NextResponse } from 'next/server';
import { handleApiError, isAdminAuthorized } from '@/lib/api/security';
import { resetDemoData } from '@/lib/db/store';

export async function POST(req: NextRequest) {
  try {
    if (!isAdminAuthorized(req)) {
      return NextResponse.json({ error: 'Unauthorized. Admin login required to reset demo dataset.' }, { status: 401 });
    }
    const result = await resetDemoData();
    return NextResponse.json({ ok: true, restoredDemoReports: result.count });
  } catch (err) {
    return handleApiError(err);
  }
}

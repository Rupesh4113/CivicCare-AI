import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/api/security';

export async function GET(req: NextRequest) {
  return NextResponse.json({ authenticated: isAdminAuthorized(req), role: isAdminAuthorized(req) ? 'admin' : 'citizen' });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { passcode?: string };
  const expected = process.env.DEMO_ADMIN_PASSCODE || 'civiccare-admin-2026';

  if (body.passcode !== expected) {
    return NextResponse.json({ error: 'Invalid admin passcode.' }, { status: 401 });
  }

  const res = NextResponse.json({ authenticated: true, role: 'admin' });
  res.cookies.set('civiccare_admin', expected, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false, role: 'citizen' });
  res.cookies.delete('civiccare_admin');
  return res;
}

import { NextResponse } from 'next/server';

import { getLink, getLinkStatus, getUnlockCookieName, getUnlockCookieValue, recordClick, unlockLink } from '@/lib/links';
import { unlockSchema } from '@/lib/validators';

export async function POST(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const formData = await request.formData();
  const password = String(formData.get('password') ?? '');
  const parsed = unlockSchema.safeParse({ password });

  if (!parsed.success) {
    return NextResponse.redirect(new URL(`/r/${code}?error=wrong-password`, request.url));
  }

  const link = await getLink(code);
  if (!link) {
    return NextResponse.redirect(new URL('/?error=missing-link', request.url));
  }

  if (getLinkStatus(link) !== 'active') {
    return NextResponse.redirect(new URL(`/r/${code}?error=inactive`, request.url));
  }

  const unlocked = await unlockLink(code, parsed.data.password);
  if (!unlocked || !unlocked.passwordHash) {
    return NextResponse.redirect(new URL(`/r/${code}?error=wrong-password`, request.url));
  }

  await recordClick(code);

  const response = NextResponse.redirect(new URL(link.originalUrl));
  response.cookies.set({
    name: getUnlockCookieName(code),
    value: getUnlockCookieValue(code, unlocked.passwordHash),
    httpOnly: true,
    sameSite: 'lax',
    secure: request.url.startsWith('https://'),
    path: `/r/${code}`,
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}

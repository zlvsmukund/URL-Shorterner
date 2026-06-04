import { NextResponse } from 'next/server';

import { createLink } from '@/lib/links';
import { createLinkSchema } from '@/lib/validators';
import { getBaseUrl } from '@/lib/base-url';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = createLinkSchema.parse(body);
    const link = await createLink({
      url: payload.url,
      alias: payload.alias,
      password: payload.password,
      expiresInHours: payload.expiresInHours,
      maxClicks: payload.maxClicks
    });

    const baseUrl = getBaseUrl(request.url);

    return NextResponse.json({
      code: link.code,
      originalUrl: link.originalUrl,
      shortUrl: `${baseUrl}/r/${link.code}`,
      statsUrl: `${baseUrl}/s/${link.code}`,
      expiresAt: link.expiresAt,
      maxClicks: link.maxClicks,
      clickCount: link.clickCount,
      passwordProtected: Boolean(link.passwordHash)
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to create link';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

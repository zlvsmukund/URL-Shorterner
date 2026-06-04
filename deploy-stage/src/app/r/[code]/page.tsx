import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { formatDate } from '@/lib/url';
import { getLink, getLinkStatus, getUnlockCookieName, getUnlockCookieValue, recordClick } from '@/lib/links';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const link = await getLink(code);

  if (!link) {
    return {
      title: 'Missing link · Tinylink',
      description: 'The requested Tinylink could not be found.'
    };
  }

  return {
    title: `Redirecting ${code}`,
    description: `Tinylink redirect for ${link.originalUrl}`
  };
}

export default async function RedirectPage({
  params,
  searchParams
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const link = await getLink(code);

  if (!link) {
    notFound();
  }

  const status = getLinkStatus(link);
  const cookieStore = await cookies();

  if (status === 'active') {
    if (!link.passwordHash) {
      await recordClick(code);
      redirect(link.originalUrl);
    }

    const unlockCookie = cookieStore.get(getUnlockCookieName(code))?.value;
    const expectedCookie = getUnlockCookieValue(code, link.passwordHash);

    if (unlockCookie === expectedCookie) {
      await recordClick(code);
      redirect(link.originalUrl);
    }
  }

  const errorMessage =
    query.error === 'wrong-password'
      ? 'That password did not match.'
      : query.error === 'inactive'
        ? 'This link is not active right now.'
        : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="w-full rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-panel backdrop-blur-xl sm:p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-gold-200/80">Tinylink</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">This link needs a check.</h1>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-3xl border border-white/10 bg-ink-950/60 p-5">
            <p className="text-sm font-medium text-white">{link.code}</p>
            <p className="mt-2 break-all text-sm leading-6 text-slate-300">{link.originalUrl}</p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-[0.24em] text-slate-500">Status</dt>
                <dd className="mt-1 text-sm text-white">{status === 'active' ? 'Ready' : status === 'expired' ? 'Expired' : 'Limit reached'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.24em] text-slate-500">Created</dt>
                <dd className="mt-1 text-sm text-white">{formatDate(link.createdAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/6 p-5">
            {link.passwordHash ? (
              <form method="post" action={`/r/${code}/unlock`} className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-white">Enter password</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    This link is password-protected. Unlock it once to continue to the destination.
                  </p>
                </div>
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  placeholder="Password"
                  className="w-full rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
                />
                {errorMessage ? (
                  <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">{errorMessage}</p>
                ) : null}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-gold-300"
                >
                  Unlock and redirect
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-white">This redirect is ready.</p>
                <p className="text-sm leading-6 text-slate-300">
                  The app is sending you forward now. If you are seeing this page, the link may have expired or reached its click limit.
                </p>
                <Link href="/" className="inline-flex rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-medium text-white">
                  Create another Tinylink
                </Link>
              </div>
            )}
          </div>
        </div>

        {status !== 'active' ? (
          <div className="mt-6 rounded-3xl border border-amber-300/20 bg-amber-500/10 px-5 py-4 text-sm text-amber-100">
            {status === 'expired' ? 'This short link has expired.' : 'This short link has reached its maximum clicks.'}
          </div>
        ) : null}
      </section>
    </main>
  );
}

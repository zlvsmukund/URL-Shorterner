import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { formatDate, formatShortDate } from '@/lib/url';
import { getLink, getLinkStatus, getLinkStatusLabel } from '@/lib/links';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const link = await getLink(code);

  if (!link) {
    return {
      title: 'Missing stats · Tinylink'
    };
  }

  return {
    title: `Stats for ${code}`,
    description: `Usage statistics for ${link.originalUrl}`
  };
}

export default async function StatsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const link = await getLink(code);

  if (!link) {
    notFound();
  }

  const status = getLinkStatus(link);
  const statusLabel = getLinkStatusLabel(link);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-panel backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-gold-200/80">Tinylink stats</p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-white sm:text-4xl">/{code}</h1>
            <p className="mt-2 break-all text-sm text-slate-300">{link.originalUrl}</p>
          </div>
          <Link href={`/r/${code}`} className="inline-flex rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-medium text-white">
            Open redirect
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total clicks" value={String(link.clickCount)} />
          <StatCard label="Status" value={statusLabel} />
          <StatCard label="Click limit" value={link.maxClicks ? String(link.maxClicks) : 'None'} />
          <StatCard label="Password protected" value={link.passwordHash ? 'Yes' : 'No'} />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <DetailCard label="Created" value={formatDate(link.createdAt)} />
          <DetailCard label="Last click" value={formatDate(link.lastClickAt)} />
          <DetailCard label="Expiration" value={formatShortDate(link.expiresAt)} />
          <DetailCard label="Redirect destination" value={link.originalUrl} mono />
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-ink-950/55 p-5 text-sm text-slate-300">
          <p className="font-semibold text-white">Current behavior</p>
          <p className="mt-2 leading-6">
            {status === 'active'
              ? 'This link is active and will continue redirecting until it expires or reaches its click limit.'
              : status === 'expired'
                ? 'This link has expired and now shows an error instead of redirecting.'
                : 'This link has reached its click limit and now stops redirecting.'}
          </p>
        </div>
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-ink-950/55 p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </article>
  );
}

function DetailCard({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className={`mt-2 text-sm leading-6 ${mono ? 'font-mono break-all text-white' : 'text-white'}`}>{value}</p>
    </article>
  );
}

"use client";

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

import { CopyButton } from '@/components/copy-button';

type LinkResult = {
  code: string;
  originalUrl: string;
  shortUrl: string;
  statsUrl: string;
  expiresAt: string | null;
  maxClicks: number | null;
  clickCount: number;
  passwordProtected: boolean;
};

type ApiError = {
  error: string;
};

function fieldValue(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

export function LinkForm() {
  const [result, setResult] = useState<LinkResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const qrcodeValue = useMemo(() => result?.shortUrl ?? '', [result]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const formData = new FormData(form);
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          url: fieldValue(formData, 'url'),
          alias: fieldValue(formData, 'alias'),
          password: fieldValue(formData, 'password'),
          expiresInHours: fieldValue(formData, 'expiresInHours'),
          maxClicks: fieldValue(formData, 'maxClicks')
        })
      });

      const payload = (await response.json()) as LinkResult | ApiError;

      if (!response.ok) {
        setResult(null);
        setErrorMessage('error' in payload ? payload.error : 'Unable to create link');
        return;
      }

      setResult(payload as LinkResult);
      form.reset();
    } catch (createError) {
      setErrorMessage(createError instanceof Error ? createError.message : 'Unable to create link');
      setResult(null);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <form onSubmit={handleSubmit} className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-panel backdrop-blur-xl sm:p-8">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-200/80">Create a Tinylink</p>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">Short links with guardrails.</h2>
          <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
            Paste a long URL, set a custom code or let Tinylink generate one, and add passwords, expiration, and click caps when needed.
          </p>
        </div>

        <div className="mt-8 grid gap-4">
          <label className="grid gap-2 text-sm font-medium text-slate-200">
            Destination URL
            <input
              name="url"
              required
              placeholder="example.com/your/article"
              className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-200">
              Custom alias
              <input
                name="alias"
                placeholder="launch-day"
                className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium text-slate-200">
              Password
              <input
                name="password"
                type="password"
                placeholder="optional"
                className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-200">
              Expiration in hours
              <input
                name="expiresInHours"
                type="number"
                min="1"
                placeholder="optional"
                className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium text-slate-200">
              Max clicks
              <input
                name="maxClicks"
                type="number"
                min="1"
                placeholder="optional"
                className="rounded-2xl border border-white/10 bg-ink-900/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-gold-300/70 focus:ring-2 focus:ring-gold-300/20"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-gold-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Creating...' : 'Create short link'}
          </button>
          <p className="text-xs text-slate-400">Aliases: 3-32 chars, letters, numbers, underscore, dash.</p>
        </div>

        {errorMessage ? (
          <p className="mt-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </p>
        ) : null}
      </form>

      <aside className="grid gap-6">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-6 shadow-panel backdrop-blur-xl sm:p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-mint-300/80">Result</p>
          {result ? (
            <div className="mt-4 space-y-5">
              <div className="rounded-3xl border border-white/10 bg-ink-950/60 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Short URL</p>
                <div className="mt-2 break-all font-mono text-lg text-white">{result.shortUrl}</div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <CopyButton value={result.shortUrl} />
                  <Link
                    href={result.statsUrl}
                    className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm font-medium text-white transition hover:border-gold-300/50 hover:bg-white/12"
                  >
                    Open stats
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
                <div className="rounded-3xl bg-white p-3 shadow-halo">
                  <QRCodeSVG value={qrcodeValue} size={160} bgColor="#ffffff" fgColor="#0b1728" includeMargin />
                </div>
                <div className="space-y-2 text-sm text-slate-300">
                  <p className="font-medium text-white">QR code ready</p>
                  <p>Scan the code to open the new Tinylink on mobile without typing the short URL.</p>
                  <p className="text-xs text-slate-400">
                    Password protected: {result.passwordProtected ? 'Yes' : 'No'} · Click limit: {result.maxClicks ?? 'None'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-3xl border border-dashed border-white/15 bg-ink-950/45 p-6 text-sm leading-6 text-slate-300">
              Your generated link will appear here with a copy button, QR code, and stats shortcut.
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5">
            <p className="text-sm font-semibold text-white">Automatic normalization</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">Bare domains such as example.com are upgraded to https://example.com before storage.</p>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5">
            <p className="text-sm font-semibold text-white">Usage controls</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">Passwords, expiration windows, and click caps all block redirects once the rule is triggered.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

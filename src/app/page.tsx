import { LinkForm } from '@/components/link-form';

const features = [
  {
    title: 'Short link creation',
    body: 'Paste a long URL and Tinylink returns a clean /r/{code} link instantly.'
  },
  {
    title: 'Password protection',
    body: 'SHA-256 hashing keeps passwords out of storage while still enforcing unlocks.'
  },
  {
    title: 'Stats and limits',
    body: 'Click counts, expiration, and max-click rules are surfaced on a dedicated stats page.'
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-tinylink-radial shadow-panel">
        <div className="grid gap-12 px-6 py-10 lg:px-10 xl:grid-cols-[1fr_auto] xl:items-center xl:px-12 xl:py-14">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex rounded-full border border-gold-300/20 bg-gold-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-gold-200">
              Tinylink
            </div>
            <div className="space-y-4">
              <h1 className="font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                A compact URL shortener with real control.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                Turn long links into short, trackable redirects with aliases, QR codes, passwords, expiration windows, and click caps.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {features.map((feature) => (
                <article key={feature.title} className="rounded-3xl border border-white/10 bg-white/6 p-5 backdrop-blur">
                  <h2 className="text-sm font-semibold text-white">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="hidden max-w-sm rounded-[2rem] border border-white/10 bg-ink-900/65 p-5 shadow-halo xl:block">
            <p className="text-sm uppercase tracking-[0.3em] text-mint-300/80">Routing preview</p>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 font-mono text-white">/r/{`{code}`}</div>
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 font-mono text-white">/s/{`{code}`}</div>
              <div className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 font-mono text-white">/api/links</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <LinkForm />
      </section>
    </main>
  );
}

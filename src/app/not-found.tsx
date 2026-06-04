import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <section className="w-full rounded-[2rem] border border-white/10 bg-white/6 p-8 shadow-panel backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.3em] text-gold-200/80">Tinylink</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-white">Link not found.</h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">
          The short code you asked for does not exist yet. Create one from the homepage and the app will store it for anonymous use.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-ink-950">
          Back home
        </Link>
      </section>
    </main>
  );
}

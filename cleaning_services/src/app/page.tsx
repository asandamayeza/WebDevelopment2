import Link from "next/link";
import { auth } from "~/server/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();
  if (session) redirect("/jobs");

  return (
    <main className="min-h-screen bg-white font-body">

      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">

            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Cleaners<span className="text-teal-600">tok</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/api/auth/signin"
              className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
            >
              Sign in
            </Link>
            <Link
              href="/api/auth/signin"
              className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-6 pb-24 pt-20">

        <div
          className="absolute inset-0 bg-cover bg-[center_top] bg-no-repeat"
          style={{ backgroundImage: "url('/images/home-bg.jpg')" }}
        />

        {/* Dark overlay for readability */}
       <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />

        {/* Keep everything above background */}
        <div className="relative z-10"></div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-400">
              Cleaning Services Marketplace
            </span>
          </div>

          <h1 className="font-display mb-6 text-5xl font-bold leading-[1.1] tracking-tight text-white md:text-6xl">
            Find trusted cleaners.<br />
            <span className="text-teal-400">Get your space spotless.</span>
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-white">
            CleanersTok connects clients who need cleaning with skilled cleaners
            looking for work. Post a job in minutes. Apply with one click.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/api/auth/signin"
              className="w-full rounded-xl bg-teal-500 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-teal-400 hover:shadow-lg sm:w-auto"
            >
              Post a Cleaning Job
            </Link>
            <Link
              href="/jobs"
              className="w-full rounded-xl bg-teal-500 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-teal-400 hover:shadow-lg sm:w-auto"
            >
              Browse Available Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────── */}
      <section className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-600">
              Simple process
            </p>
            <h2 className="font-display text-3xl font-bold text-slate-900">
              How CleanersTok works
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create an account",
                desc: "Sign in. Choose whether you are a client looking for cleaners or a cleaner looking for work.",

              },
              {
                step: "02",
                title: "Post or browse jobs",
                desc: "Clients post detailed cleaning jobs with location, budget and requirements. Cleaners search and filter to find the perfect match.",

              },
              {
                step: "03",
                title: "Connect and get it done",
                desc: "Cleaners apply to jobs. Clients review applications and message candidates directly through the platform to confirm details.",

              },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-card">

                <div className="font-display mb-2 text-4xl font-bold text-slate-100">
                  {item.step}
                </div>
                <h3 className="font-display mb-2 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────────────────── */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-600">
              Service types
            </p>
            <h2 className="font-display text-3xl font-bold text-slate-900">
              What type of cleaning do you need?
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: "Residential", desc: "Houses & apartments", color: "bg-teal-50 text-teal-700 border-teal-100" },
              { label: "Commercial", desc: "Offices & retail", color: "bg-teal-50 text-teal-700 border-teal-100" },
              { label: "Deep Clean", desc: "Thorough top-to-toe", color: "bg-teal-50 text-teal-700 border-teal-100" },
              { label: "Move-Out", desc: "End of tenancy", color: "bg-teal-50 text-teal-700 border-teal-100" },
            ].map((cat) => (
              <Link
                key={cat.label}
                href="/jobs"
                className={`group rounded-2xl border p-6 transition-all hover:-translate-y-0.5 hover:shadow-card ${cat.color}`}
              >
                <p className="font-display text-base font-bold">{cat.label}</p>
                <p className="mt-1 text-xs opacity-70">{cat.desc}</p>
                <div className="mt-4 flex items-center text-xs font-semibold opacity-60 transition-opacity group-hover:opacity-100">
                  Browse jobs
                  <svg className="ml-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
<section className="relative overflow-hidden px-6 py-20">

  {/* Background image */}
  <div
    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
    style={{ backgroundImage: "url('/images/cta-bg.jpg')" }}
  />

  {/* Dark overlay */}
  <div className="absolute inset-0 bg-black/70" />

  {/* Content */}
  <div className="relative z-10 mx-auto max-w-2xl text-center">
    <h2 className="font-display mb-4 text-3xl font-bold text-white">
      Ready to get started?
    </h2>
    <p className="mb-8 text-slate-200">
      Join hundreds of clients and cleaners already using CleanHub.
      It is free to sign up.
    </p>
    <Link
      href="/api/auth/signin"
      className="inline-block rounded-xl bg-teal-500 px-8 py-4 text-base font-semibold text-white transition-all hover:bg-teal-400"
    >
      Create a free account
    </Link>
  </div>

</section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-100 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-display text-sm font-bold text-slate-400">
            Clean<span className="text-teal-600">Hub</span>
          </span>
          <p className="text-xs text-slate-400">
            Built with T3 Stack · Next.js · tRPC · Prisma · MongoDB
          </p>
        </div>
      </footer>

    </main>
  );
}

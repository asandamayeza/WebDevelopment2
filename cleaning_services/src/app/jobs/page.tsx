"use client";

import { useState }   from "react";
import Link           from "next/link";
import { useSession } from "next-auth/react";
import { api }        from "~/trpc/react";
import { Navbar }     from "~/components/Navbar";

const CATEGORIES = ["RESIDENTIAL", "COMMERCIAL", "DEEP_CLEAN", "MOVE_OUT"] as const;
type Category = (typeof CATEGORIES)[number];

const CAT_STYLES: Record<string, string> = {
  RESIDENTIAL: "bg-teal-50   text-teal-700   border-teal-200",
  COMMERCIAL:  "bg-teal-50   text-teal-700   border-teal-200",
  DEEP_CLEAN:  "bg-teal-50   text-teal-700   border-teal-200",
  MOVE_OUT:    "bg-teal-50   text-teal-700   border-teal-200",
};

const STATUS_STYLES: Record<string, string> = {
  OPEN:        "bg-emerald-50 text-emerald-700",
  IN_PROGRESS: "bg-amber-50   text-amber-700",
  COMPLETED:   "bg-slate-100  text-slate-500",
};

export default function JobsPage() {
  const { data: session } = useSession();
  const [search,    setSearch]    = useState("");
  const [category,  setCategory]  = useState<Category | undefined>();
  const [maxBudget, setMaxBudget] = useState<number | undefined>();

  const { data: jobs, isLoading } = api.job.getAll.useQuery({
    search:    search || undefined,
    category,
    maxBudget,
  });

  const utils         = api.useUtils();
  const applyMutation = api.job.applyToJob.useMutation({
    onSuccess: () => void utils.job.getAll.invalidate(),
    onError:   (error) => alert(error.message),
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Page header */}
      <div className="border-b border-slate-200 bg-white px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-widest text-teal-600">
                Available work
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                Browse Cleaning Jobs
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                {isLoading ? "Loading..." : `${jobs?.length ?? 0} jobs available`}
              </p>
            </div>
            {session?.user.role === "CLIENT" && (
              <Link
                href="/post-job"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
                </svg>
                Post a Job
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">

        {/* Filter bar */}
        <div className="mb-8 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          {/* Search */}
          <div className="relative min-w-48 flex-1">
            <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
            </svg>
            <input
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
              placeholder="Search jobs or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category */}
          <select
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/10"
            value={category ?? ""}
            onChange={(e) => setCategory((e.target.value as Category) || undefined)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace("_", " ")}</option>
            ))}
          </select>

          {/* Budget */}
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">R</span>
            <input
              type="number"
              className="w-36 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-8 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
              placeholder="Max budget"
              onChange={(e) => setMaxBudget(e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          {/* Clear */}
          {(search ?? category ?? maxBudget) && (
            <button
              onClick={() => { setSearch(""); setCategory(undefined); setMaxBudget(undefined); }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-400 transition hover:border-slate-300 hover:text-slate-600"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Clear
            </button>
          )}
        </div>

        {/* Skeletons */}
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-slate-100 bg-white p-6">
                <div className="mb-4 h-5 w-24 animate-pulse rounded-full bg-slate-200" />
                <div className="mb-2 h-5 w-4/5 animate-pulse rounded-lg bg-slate-200" />
                <div className="mb-4 h-4 w-2/5 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-14 w-full animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-4 flex justify-between">
                  <div className="h-6 w-16 animate-pulse rounded-lg bg-slate-200" />
                  <div className="h-8 w-24 animate-pulse rounded-xl bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Job grid */}
        {!isLoading && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs?.map((job) => (
              <article
                key={job.id}
                className="group flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
              >
                {/* Top */}
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${CAT_STYLES[job.category] ?? ""}`}>
                    {job.category.replace("_", " ")}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[job.status] ?? ""}`}>
                    {job.status.replace("_", " ")}
                  </span>
                </div>

                {/* Title */}
                <h2 className="font-display mb-1.5 text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-teal-700">
                  {job.title}
                </h2>

                {/* Location */}
                <div className="mb-3 flex items-center gap-1.5 text-xs text-slate-400">
                  <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                  </svg>
                  {job.location}
                </div>

                {/* Description */}
                <p className="mb-5 flex-1 text-sm leading-relaxed text-slate-500 line-clamp-2">
                  {job.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900">
                      R{job.budget.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-400">{job.frequency.replace("_", "-")}</p>
                  </div>

                  {session?.user?.role === "CLEANER" && job.status === "OPEN" && (
                    <button
                      onClick={() => applyMutation.mutate({ jobId: job.id })}
                      disabled={applyMutation.isPending}
                      className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
                    >
                      {applyMutation.isPending ? "Applying..." : "Apply Now"}
                    </button>
                  )}

                  {!session && (
                    <Link
                      href="/signin"
                      className="rounded-xl border border-teal-200 px-4 py-2 text-sm font-semibold text-teal-600 transition-colors hover:bg-teal-50"
                    >
                      Sign in to apply
                    </Link>
                  )}
                </div>

                {job.postedBy && (
                  <p className="mt-3 border-t border-slate-50 pt-3 text-xs text-slate-400">
                    Posted by{" "}
                    <span className="font-medium text-slate-600">{job.postedBy.name}</span>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && jobs?.length === 0 && (
          <div className="py-24 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <svg className="h-8 w-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
              </svg>
            </div>
            <h3 className="font-display mb-1 text-lg font-bold text-slate-700">No jobs found</h3>
            <p className="text-sm text-slate-400">Try adjusting your filters.</p>
          </div>
        )}

      </div>
    </div>
  );
}

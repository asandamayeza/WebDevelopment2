"use client";

import { useRouter }   from "next/navigation";
import { useSession }  from "next-auth/react";
import { api }         from "~/trpc/react";
import { Navbar }      from "~/components/Navbar";

const CATEGORIES  = ["RESIDENTIAL", "COMMERCIAL", "DEEP_CLEAN", "MOVE_OUT"] as const;
const FREQUENCIES = ["ONCE_OFF", "WEEKLY", "BI_WEEKLY", "MONTHLY"] as const;

export default function PostJobPage() {
  const router            = useRouter();
  const { data: session } = useSession();
  const utils             = api.useUtils();

  const createJob = api.job.create.useMutation({
    onSuccess: async () => {
      await utils.job.getAll.invalidate();
      router.push("/jobs");
    },
  });

  if (session && session.user.role !== "CLIENT") {
    return (
      <div className="min-h-screen bg-slate-50 font-body">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center p-8 text-center">
          <div>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50">
              <svg className="h-8 w-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
              </svg>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-800">Clients only</h2>
            <p className="mt-1 text-sm text-slate-500">Only clients can post jobs. You are signed in as a cleaner.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    createJob.mutate({
      title:       form.get("title")       as string,
      description: form.get("description") as string,
      location:    form.get("location")    as string,
      category:    form.get("category")    as typeof CATEGORIES[number],
      budget:      Number(form.get("budget")),
      frequency:   (form.get("frequency") as typeof FREQUENCIES[number]) ?? "ONCE_OFF",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body">
      <Navbar />

      {/* Page header */}
      <div className="border-b border-slate-100 bg-white px-6 py-10">
        <div className="mx-auto max-w-2xl">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-teal-600">New listing</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">Post a Cleaning Job</h1>
          <p className="mt-1 text-sm text-slate-400">Fill in the details below and cleaners will be able to apply.</p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-10">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-card">

          {/* Title */}
          <div className="mb-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Job title <span className="text-red-400">*</span>
            </label>
            <input
              name="title"
              required
              minLength={5}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
              placeholder="e.g. Weekly house clean — 3 bedroom home in Sandton"
            />
          </div>

          {/* Location */}
          <div className="mb-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Location <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
              </svg>
              <input
                name="location"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
                placeholder="e.g. Sandton, Johannesburg"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea
              name="description"
              required
              rows={4}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
              placeholder="Describe what needs to be cleaned, any special requirements, access instructions..."
            />
          </div>

          {/* Category & Budget */}
          <div className="mb-6 grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                name="category"
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400 focus:ring-2 focus:ring-teal-400/10"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c.replace("_", " ")}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Budget (R) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">R</span>
                <input
                  name="budget"
                  type="number"
                  required
                  min={1}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-8 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-400/10"
                  placeholder="350"
                />
              </div>
            </div>
          </div>

          {/* Frequency */}
          <div className="mb-8">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Frequency
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FREQUENCIES.map((f) => (
                <label key={f} className="relative flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-center text-xs font-medium text-slate-600 transition-all hover:border-teal-400 hover:text-teal-700 has-[:checked]:border-teal-500 has-[:checked]:bg-teal-50 has-[:checked]:text-teal-700">
                  <input type="radio" name="frequency" value={f} className="sr-only" defaultChecked={f === "ONCE_OFF"} />
                  {f.replace("_", "-")}
                </label>
              ))}
            </div>
          </div>

          {/* Error */}
          {createJob.error && (
            <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
              {createJob.error.message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={createJob.isPending}
            className="w-full rounded-xl bg-teal-600 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:opacity-50"
          >
            {createJob.isPending ? "Publishing..." : "Publish Job"}
          </button>
        </form>
      </div>
    </div>
  );
}

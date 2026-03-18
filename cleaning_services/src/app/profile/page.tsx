"use client";

import { useSession, signOut } from "next-auth/react";
import { api }                 from "~/trpc/react";
import { Navbar }              from "~/components/Navbar";

export default function ProfilePage() {
  const { data: session } = useSession();

  const { data: myJobs } = api.job.getAll.useQuery(undefined, {
    enabled: !!session,
  });

  const postedJobs = myJobs?.filter((job) => job.postedById === session?.user.id);

  const utils     = api.useUtils();
  const deleteJob = api.job.delete.useMutation({
    onSuccess: () => void utils.job.getAll.invalidate(),
  });

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 font-body">
        <Navbar />
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-slate-400">You must be signed in to view your profile.</p>
        </div>
      </div>
    );
  }

  const STATUS_STYLES: Record<string, string> = {
    OPEN:        "bg-emerald-50 text-emerald-700",
    IN_PROGRESS: "bg-amber-50   text-amber-700",
    COMPLETED:   "bg-slate-100  text-slate-500",
  };

  return (
    <div className="min-h-screen bg-slate-50 font-body">
      <Navbar />

      {/* Page header */}
      <div className="border-b border-slate-100 bg-white px-6 py-10">
        <div className="mx-auto max-w-3xl">
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-teal-600">Account</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">My Profile</h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-10 space-y-6">

        {/* ── User card ─────────────────────────────────────────────────── */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-center gap-5">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt="avatar"
                className="h-16 w-16 rounded-2xl ring-2 ring-teal-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-2xl font-bold text-teal-700">
                {session.user.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {session.user.name}
              </h2>
              <p className="text-sm text-slate-400">{session.user.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                  {session.user.role}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Verified account
                </span>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
            {[
              { label: "Jobs posted",   value: postedJobs?.length ?? 0 },
              { label: "Active jobs",   value: postedJobs?.filter((j) => j.status === "OPEN").length ?? 0 },
              { label: "Completed",     value: postedJobs?.filter((j) => j.status === "COMPLETED").length ?? 0 },
            ].map((s) => (
              <div key={s.label} className="bg-white px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Posted jobs (clients only) ─────────────────────────────────── */}
        {session.user.role === "CLIENT" && (
          <div>
            <h2 className="font-display mb-4 text-lg font-bold text-slate-800">My Posted Jobs</h2>

            {postedJobs?.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center">
                <p className="text-sm text-slate-400">No jobs posted yet.</p>
                <a
                  href="/post-job"
                  className="mt-3 inline-block rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  Post your first job
                </a>
              </div>
            )}

            <div className="space-y-3">
              {postedJobs?.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-card"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold text-slate-800">{job.title}</h3>
                      <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[job.status] ?? ""}`}>
                        {job.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {job.location} · R{job.budget.toLocaleString()} · {job.frequency.replace("_", "-")}
                      {job.applicantIds.length > 0 && (
                        <span className="ml-2 font-medium text-teal-600">
                          {job.applicantIds.length} applicant{job.applicantIds.length !== 1 ? "s" : ""}
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteJob.mutate({ id: job.id })}
                    disabled={deleteJob.isPending}
                    className="ml-4 flex-shrink-0 rounded-xl border border-red-100 px-3 py-1.5 text-xs font-semibold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Sign out ─────────────────────────────────────────────────────── */}
        <button
          onClick={() => void signOut({ callbackUrl: "/" })}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
        >
          Sign out
        </button>

      </div>
    </div>
  );
}

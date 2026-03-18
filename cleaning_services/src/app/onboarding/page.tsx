"use client";

import { useRouter }  from "next/navigation";
import { useSession } from "next-auth/react";
import { useState }   from "react";

export default function OnboardingPage() {
  const router                    = useRouter();
  const { data: session, update } = useSession();
  const [role,    setRole]        = useState<"CLIENT" | "CLEANER">("CLIENT");
  const [loading, setLoading]     = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    await fetch("/api/set-role", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ role }),
    });
    await update();
    router.push("/jobs");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-white px-4 py-12">

      {/* Background */}
      <div className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 40%, rgba(13,148,136,0.15) 0%, transparent 50%),
                            radial-gradient(circle at 70% 70%, rgba(20,184,166,0.1) 0%, transparent 40%)`,
        }}
      />

      <div className="relative w-full max-w-lg">

        {/* Logo */}
        <div className="mb-8 text-center">

          <h1 className="font-display text-2xl font-bold text-teal-600">
            Welcome to CleanHub
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            One last step — tell us how you will use the platform.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-700 bg-slate-800 p-8">

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            I want to
          </p>

          {/* Role cards */}
          <div className="mb-8 grid grid-cols-2 gap-4">
            {/* Client */}
            <button
              onClick={() => setRole("CLIENT")}
              className={`group relative rounded-2xl border-2 p-6 text-left transition-all ${
                role === "CLIENT"
                  ? "border-teal-500 bg-teal-500/10"
                  : "border-slate-600 hover:border-slate-500"
              }`}
            >
              {role === "CLIENT" && (
                <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-teal-500">
                  <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4.5 12.75l6 6 9-13.5"/>
                  </svg>
                </div>
              )}

              <p className="font-display font-bold text-white">Find Cleaners</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Post cleaning jobs and hire vetted cleaners
              </p>
              <span className="mt-2 inline-block rounded-full bg-teal-500/20 px-2 py-0.5 text-xs font-medium text-teal-400">
                Client
              </span>
            </button>

            {/* Cleaner */}
            <button
              onClick={() => setRole("CLEANER")}
              className={`group relative rounded-2xl border-2 p-6 text-left transition-all ${
                role === "CLEANER"
                  ? "border-teal-500 bg-teal-500/10"
                  : "border-slate-600 hover:border-slate-500"
              }`}
            >
              {role === "CLEANER" && (
                <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-teal-500">
                  <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4.5 12.75l6 6 9-13.5"/>
                  </svg>
                </div>
              )}
         
              <p className="font-display font-bold text-white">Find Work</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Browse and apply to cleaning jobs near you
              </p>
              <span className="mt-2 inline-block rounded-full bg-teal-500/20 px-2 py-0.5 text-xs font-medium text-teal-400">
                Cleaner
              </span>
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-xl bg-teal-600 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Continue to CleanHub"}
          </button>

          <p className="mt-4 text-center text-xs text-slate-500">
            You can always change your role later from your profile.
          </p>
        </div>
      </div>
    </main>
  );
}

"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
    const router = useRouter();
    const [tab, setTab] = useState<"login" | "register">("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const result = await signIn("credentials", {
            email,
            password,
            name,
            action: tab,
            redirect: false,
        });

        setLoading(false);

        if (result?.error) {
            setError(
                result.error
                    .replace(/Read more at.*/s, "")
                    .replace("CredentialsSignin", "")
                    .trim() || "Something went wrong."
            );
            return;
        }

        router.push("/onboarding");
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center bg-teal-950 px-4 py-12">
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(20,184,166,0.25) 0%, transparent 65%)",
                }}
            />

            <div className="relative w-full max-w-sm">

                {/* Logo */}
                <div className="mb-8 text-center">

                    <h1 className="font-display text-3xl font-bold tracking-tight text-teal-400">
                        Cleaners<span className="text-teal-400">tok</span>
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        {tab === "login"
                            ? "Welcome back — sign in to your account"
                            : "Create a free account to get started"}
                    </p>
                </div>

                {/* Card */}
               <div className="rounded-2xl border border-teal-800/50 bg-teal-900/70 p-8 backdrop-blur-md shadow-xl">
                    {/* Tab switcher */}
                    <div className="bg-white border-slate-300 text-slate-900 placeholder-slate-400">
                        <button
                            type="button"
                            onClick={() => { setTab("login"); setError(""); }}
                            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${tab === "login"
                                    ? "bg-teal-600 text-white shadow-sm"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            Sign in
                        </button>
                        <button
                            type="button"
                            onClick={() => { setTab("register"); setError(""); }}
                            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${tab === "register"
                                    ? "bg-teal-600 text-white shadow-sm"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                        >
                            Register
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {tab === "register" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                                    Full name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name"
                                    className="w-full rounded-xl border border-slate-400 bg-slate-700/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                />
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                                Email address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="user1@gmail.com"
                                required
                                className="w-full rounded-xl border border-slate-600 bg-slate-700/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full rounded-xl border border-slate-600 bg-slate-700/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-teal-600 py-3.5 text-sm font-semibold text-white transition-all hover:bg-teal-500 active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading
                                ? "Please wait..."
                                : tab === "login"
                                    ? "Sign in to CleanHub"
                                    : "Create my account"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-5 flex items-center gap-3">
                        <hr className="flex-1 border-slate-700" />
                        <span className="text-xs font-medium text-slate-600">or continue with</span>
                        <hr className="flex-1 border-slate-700" />
                    </div>

                    {/* Discord */}
                    <button
                        type="button"
                        onClick={() => void signIn("discord", { callbackUrl: "/onboarding" })}
                        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-600 bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 active:scale-[0.98]"
                    >
                        <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 24 24" fill="white">
                            <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" />
                        </svg>
                        Continue with Discord
                    </button>

                    <p className="mt-5 text-center text-xs text-slate-600">
                        By continuing you agree to our{" "}
                        <span className="text-teal-500">Terms</span> and{" "}
                        <span className="text-teal-500">Privacy Policy</span>
                    </p>
                </div>
            </div>
        </main>
    );
}

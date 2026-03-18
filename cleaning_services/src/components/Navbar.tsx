"use client";

import Link            from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";

export function Navbar() {
  const { data: session } = useSession();
  const pathname          = usePathname();

  const navLinks = [
    { href: "/jobs",     label: "Browse Jobs" },
    { href: "/messages", label: "Messages",   auth: true },
    { href: "/profile",  label: "Profile",    auth: true },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">

          <span className="font-display text-lg font-700 tracking-tight text-slate-900">
            Cleaners<span className="text-teal-600">Tok</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            if (link.auth && !session) return null;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-4 py-2 text-sm font-500 transition-colors ${
                  active
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Auth */}
        <div className="flex items-center gap-3">
          {session ? (
            <>
              {session.user.role === "CLIENT" && (
                <Link
                  href="/post-job"
                  className="hidden rounded-lg bg-teal-600 px-4 py-2 text-sm font-600 text-white transition-colors hover:bg-teal-700 sm:block"
                >
                  + Post a Job
                </Link>
              )}
              <div className="flex items-center gap-2">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt="avatar"
                    className="h-8 w-8 rounded-full ring-2 ring-teal-100"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-xs font-700 text-teal-700">
                    {session.user.name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <button
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-500 text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-700"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => void signIn()}
                className="text-sm font-500 text-slate-500 transition-colors hover:text-slate-800"
              >
                Sign in
              </button>
              <button
                onClick={() => void signIn()}
                className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-600 text-white transition-colors hover:bg-teal-700"
              >
                Get started
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}


"use client";

import { useState } from "react";
import { login } from "../actions";

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSubmitting(true);

    try {
      const result = await login(formData);

      if (result?.error) {
        setError(result.error);
        setSubmitting(false);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F6F1] px-5 py-12">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border border-[#D9DED2] opacity-60" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full border border-[#D9DED2] opacity-60" />

      <div className="relative w-full max-w-[440px]">
        {/* Brand */}
        <div className="mb-9 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-[#D9DED2] text-[#344638]">
            <span className="font-display text-2xl">B</span>
          </div>

          <p className="mb-2 font-body text-[10px] uppercase tracking-[0.35em] text-[#879080]">
            The Birym Valley Lodge
          </p>

          <h1 className="font-display text-3xl text-[#28372D] sm:text-4xl">
            Welcome back.
          </h1>

          <p className="mt-3 font-body text-sm text-[#85877F]">
            Sign in to access your administration and staff portal.
          </p>
        </div>

        {/* Login Card */}
        <form
          action={handleSubmit}
          className="border border-[#E5E5DC] bg-white px-7 py-9 shadow-[0_15px_60px_rgba(40,55,45,0.05)] sm:px-10 sm:py-11"
        >
          <div className="mb-8">
            <h2 className="font-display text-xl text-[#28372D]">
              Administrator Login
            </h2>
            <p className="mt-1 font-body text-xs text-[#999B91]">
              Enter your credentials to continue.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block font-body text-[10px] uppercase tracking-[0.18em] text-[#6D766B]"
              >
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="admin@example.com"
                required
                disabled={submitting}
                className="h-12 w-full border border-[#E4E5DC] bg-[#FAFAF7] px-4 font-body text-sm text-[#28372D] outline-none transition placeholder:text-[#B5B7AE] focus:border-[#536B55] focus:bg-white disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block font-body text-[10px] uppercase tracking-[0.18em] text-[#6D766B]"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                disabled={submitting}
                className="h-12 w-full border border-[#E4E5DC] bg-[#FAFAF7] px-4 font-body text-sm text-[#28372D] outline-none transition placeholder:text-[#B5B7AE] focus:border-[#536B55] focus:bg-white disabled:opacity-60"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="border border-red-100 bg-red-50 px-4 py-3 font-body text-xs text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group flex h-13 w-full items-center justify-center gap-3 bg-[#344638] px-5 font-body text-[10px] uppercase tracking-[0.25em] text-white transition duration-300 hover:bg-[#26372A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}

              {!submitting && (
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              )}
            </button>
          </div>

          <div className="mt-8 border-t border-[#EEEEEA] pt-6 text-center">
            <p className="font-body text-[10px] tracking-wide text-[#A2A399]">
              AUTHORIZED PERSONNEL ONLY
            </p>
          </div>
        </form>

        {/* Footer */}
        <p className="mt-8 text-center font-body text-[10px] tracking-wide text-[#A3A59B]">
          © {new Date().getFullYear()} Birym Valley Lodge. All rights reserved.
        </p>
      </div>
    </main>
  );
}

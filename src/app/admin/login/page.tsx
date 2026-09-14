// src/app/admin/login/page.tsx
"use client";

import { useState } from "react";
import { login } from "../actions";

export default function AdminLoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50 px-6">
      <form
        action={handleSubmit}
        className="w-full max-w-sm border border-stone-200 bg-white p-8"
      >
        <h1 className="font-display mb-1 text-2xl text-stone-900">
          Admin Login
        </h1>
        <p className="font-body mb-6 text-sm text-stone-500">
          Birym Valley Lodge
        </p>

        <div className="flex flex-col gap-4">
          <div>
            <label className="font-body mb-2 block text-xs uppercase tracking-wide text-stone-500">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              className="w-full border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="font-body mb-2 block text-xs uppercase tracking-wide text-stone-500">
              Password
            </label>
            <input
              name="password"
              type="password"
              required
              className="w-full border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          {error && <p className="font-body text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 bg-stone-900 py-3 font-body text-xs uppercase tracking-[0.2em] text-white hover:bg-stone-700"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>
    </div>
  );
}
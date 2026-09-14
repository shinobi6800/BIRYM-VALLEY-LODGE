// src/lib/supabase/service.ts
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Server-only. Never import this in a "use client" file or expose the key to the browser.
export function createServiceClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
};
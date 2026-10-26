import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin-emails";
import { logout } from "../actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4 sm:px-10">
        <Link href="/admin" className="text-lg font-semibold text-stone-900">
          Birym Valley Lodge — Admin
        </Link>
        <form action={logout}>
          <button className="text-xs font-medium uppercase tracking-[0.2em] text-stone-500 hover:text-stone-900">
            Log out
          </button>
        </form>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-10">{children}</main>
    </div>
  );
}

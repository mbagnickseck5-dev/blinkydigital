import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminEmail } from "@/lib/admin-auth";
import { config, isSupabaseConfigured } from "@/lib/config";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdminEmail()) redirect("/admin");
  const ready = isSupabaseConfigured() && Boolean(config.supabase.anonKey) && config.adminEmails.length > 0;
  return (
    <main className="grid min-h-screen place-items-center bg-navy-950 px-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-navy-900 p-8">
        <Image src="/logo-blinky-academy.webp" alt="Blinky Academy" width={56} height={56} className="rounded-full" />
        <h1 className="mt-5 text-2xl font-bold">Administration</h1>
        <p className="mt-1 text-sm text-white/60">DIGITAL CASH 2027</p>
        {ready ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-xl bg-amber-300/10 p-4 text-sm text-amber-200">
            Supabase ou ADMIN_EMAILS n&apos;est pas encore configuré. Voir docs/SUPABASE.md.
          </p>
        )}
      </div>
    </main>
  );
}

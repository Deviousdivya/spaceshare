import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { demoMode } from "@/lib/env";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-page grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mb-6 mt-1 text-sm text-slate-600">Log in to manage your bookings and listings.</p>
        <AuthForm mode="login" next={next} />
        {demoMode() && <p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Demo: renter@spaceshare.demo or maya@spaceshare.demo · password Passw0rd!demo</p>}
      </div>
    </div>
  );
}

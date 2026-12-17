import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-page grid place-items-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mb-6 mt-1 text-sm text-slate-600">Rent spaces or earn from yours — one account does both.</p>
        <AuthForm mode="signup" next={next} />
        
      </div>
    </div>
  );
}

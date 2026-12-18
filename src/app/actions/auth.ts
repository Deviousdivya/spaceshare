"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { loginSchema, signupSchema } from "@/lib/validation";
import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";

async function clientKey(scope: string) {
  const h = await headers();
  return `${scope}:${h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"}`;
}

export type FormState = { error?: string; ok?: boolean; fieldErrors?: Record<string, string[] | undefined> } | undefined;

const safeNext = (n: FormDataEntryValue | null) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");

export async function signupAction(_: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(await clientKey("signup"), 5, 10 * 60_000)) return { error: "Too many sign-up attempts. Try again in a few minutes." };
  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const exists = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
  if (exists) return { fieldErrors: { email: ["An account with this email already exists"] } };

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      subscription: { create: {} },
    },
  });
  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  if (!rateLimit(await clientKey("login"), 8, 5 * 60_000)) return { error: "Too many login attempts. Please wait a few minutes." };
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password" };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // Always run a hash comparison so response time does not reveal whether the email exists.
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? "$2a$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv");
  if (!user || !ok) return { error: "Incorrect email or password" };

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

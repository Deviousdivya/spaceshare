"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { destroySession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import type { FormState } from "./auth";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: z.string().trim().max(30).optional().transform((v) => v || null),
  bio: z.string().trim().max(400).optional().transform((v) => v || null),
});

const passwordSchema = z.object({
  current: z.string().min(1, "Enter your current password"),
  next: z.string().min(8, "Use at least 8 characters").max(100),
});

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/settings");
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/settings");
  const parsed = passwordSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(parsed.data.current, row.passwordHash))) return { fieldErrors: { current: ["Current password is incorrect"] } };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.next) } });
  return { ok: true };
}

export async function deleteAccountAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/settings");
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await verifyPassword(String(fd.get("password") ?? ""), row.passwordHash))) return { error: "Password is incorrect" };

  const now = new Date();
  const active = await db.booking.count({
    where: { status: { in: ["CONFIRMED", "PENDING_PAYMENT"] }, endAt: { gt: now }, OR: [{ renterId: user.id }, { space: { ownerId: user.id } }] },
  });
  if (active > 0) return { error: "Cancel your upcoming bookings (as renter or host) before deleting your account." };

  await db.user.delete({ where: { id: user.id } });
  await destroySession();
  redirect("/?deleted=1");
}
